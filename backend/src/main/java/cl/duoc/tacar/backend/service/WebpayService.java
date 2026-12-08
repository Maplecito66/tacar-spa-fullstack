package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.Cotizacion;
import cl.duoc.tacar.backend.model.Orden;
import cl.duoc.tacar.backend.model.PagoTransferencia;
import cl.duoc.tacar.backend.repository.CotizacionRepository;
import cl.duoc.tacar.backend.repository.OrdenRepository;
import cl.duoc.tacar.backend.repository.PagoTransferenciaRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class WebpayService {

    private final PagoTransferenciaRepository pagoRepository;
    private final CotizacionRepository cotizacionRepository;
    private final OrdenRepository ordenRepository;
    private final EmailService emailService;
    private final RestClient restClient;

    // Credenciales públicas de integración oficial Transbank Webpay Plus
    @Value("${WEBPAY_URL:https://webpay3gint.transbank.cl/rswebpaytransaction/api/webpay/v1.2/transactions}")
    private String webpayBaseUrl;

    @Value("${WEBPAY_COMMERCE_CODE:597055555532}")
    private String commerceCode;

    @Value("${WEBPAY_API_KEY:579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C}")
    private String apiKey;

    @Value("${FRONTEND_URL:http://localhost:5173}")
    private String frontendUrl;

    public WebpayService(PagoTransferenciaRepository pagoRepository,
                         CotizacionRepository cotizacionRepository,
                         OrdenRepository ordenRepository,
                         EmailService emailService) {
        this.pagoRepository = pagoRepository;
        this.cotizacionRepository = cotizacionRepository;
        this.ordenRepository = ordenRepository;
        this.emailService = emailService;
        this.restClient = RestClient.create();
    }

    // 1. Iniciar transacción leyendo el monto EXCLUSIVAMENTE desde la BD
    @SuppressWarnings("unchecked")
    public Map<String, Object> iniciarTransaccion(String tipo, Integer idReferencia) {
        int montoRealBD;
        String buyOrder;
        Cotizacion cotizacion = null;
        Orden orden = null;

        if ("COTIZACION".equalsIgnoreCase(tipo)) {
            cotizacion = cotizacionRepository.findById(idReferencia)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cotización no encontrada"));

            if (!"COTIZADA".equalsIgnoreCase(cotizacion.getEstado()) || cotizacion.getMontoCotizado() == null || cotizacion.getMontoCotizado() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Esta cotización aún no tiene precio aprobado para pago.");
            }
            montoRealBD = cotizacion.getMontoCotizado();
            buyOrder = "COT-" + cotizacion.getId() + "-" + System.currentTimeMillis() % 10000;

        } else if ("ORDEN".equalsIgnoreCase(tipo)) {
            orden = ordenRepository.findById(idReferencia.longValue())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Orden no encontrada"));

            montoRealBD = orden.getTotal().intValue();
            if (montoRealBD <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El monto de la orden debe ser mayor a 0.");
            }
            buyOrder = "ORD-" + orden.getId() + "-" + System.currentTimeMillis() % 10000;
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de pago inválido (use COTIZACION u ORDEN).");
        }

        String sessionId = "SES-" + UUID.randomUUID().toString().substring(0, 8);
        String returnUrl = frontendUrl + "/retorno-webpay";

        Map<String, Object> bodyTransbank = new HashMap<>();
        bodyTransbank.put("buy_order", buyOrder);
        bodyTransbank.put("session_id", sessionId);
        bodyTransbank.put("amount", montoRealBD);
        bodyTransbank.put("return_url", returnUrl);

        Map<String, Object> respuestaTbk = restClient.post()
                .uri(webpayBaseUrl)
                .header("Tbk-Api-Key-Id", commerceCode)
                .header("Tbk-Api-Key-Secret", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(bodyTransbank)
                .retrieve()
                .body(Map.class);

        String tokenWs = (String) respuestaTbk.get("token");
        String urlWebpay = (String) respuestaTbk.get("url");

        PagoTransferencia pago = new PagoTransferencia();
        pago.setBuyOrder(buyOrder);
        pago.setTokenWs(tokenWs);
        pago.setCotizacion(cotizacion);
        pago.setOrden(orden);
        pago.setMonto(montoRealBD);
        pago.setEstado("INICIADO");
        pagoRepository.save(pago);

        return Map.of(
                "token", tokenWs,
                "url", urlWebpay,
                "buyOrder", buyOrder,
                "monto", montoRealBD
        );
    }

    // 2. Confirmar transacción al volver de Webpay Plus y disparar correos
    @SuppressWarnings("unchecked")
    public PagoTransferencia confirmarTransaccion(String tokenWs) {
        PagoTransferencia pago = pagoRepository.findByTokenWs(tokenWs)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Token de transacción no encontrado"));

        // Evitar doble confirmación si el usuario recarga la página
        if ("APROBADO".equals(pago.getEstado())) {
            return pago;
        }

        Map<String, Object> respuestaCommit = restClient.put()
                .uri(webpayBaseUrl + "/" + tokenWs)
                .header("Tbk-Api-Key-Id", commerceCode)
                .header("Tbk-Api-Key-Secret", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(Map.class);

        Integer responseCode = (Integer) respuestaCommit.get("response_code");
        String status = (String) respuestaCommit.get("status");
        String authCode = (String) respuestaCommit.get("authorization_code");

        Map<String, Object> cardDetail = (Map<String, Object>) respuestaCommit.get("card_detail");
        String cardNumber = cardDetail != null ? (String) cardDetail.get("card_number") : "XXXX";

        pago.setFechaConfirmacion(LocalDateTime.now());
        pago.setCodigoAutorizacion(authCode);
        pago.setUltimosDigitosTarjeta(cardNumber);

        if (responseCode != null && responseCode == 0 && "AUTHORIZED".equalsIgnoreCase(status)) {
            pago.setEstado("APROBADO");

            String emailCliente = "";
            String nombreCliente = "";
            String concepto = "";

            if (pago.getCotizacion() != null) {
                Cotizacion cot = pago.getCotizacion();
                cot.setEstado("PAGADA");
                cotizacionRepository.save(cot);

                emailCliente = cot.getUsuario().getEmail();
                nombreCliente = cot.getUsuario().getNombre();
                concepto = "Cotización #" + cot.getId() + " - " + cot.getServicio().getNombre();
            } else if (pago.getOrden() != null) {
                Orden ord = pago.getOrden();
                emailCliente = ord.getUsuario().getEmail();
                nombreCliente = ord.getUsuario().getNombre();
                concepto = "Orden de Servicio #" + ord.getId();
            }

            boolean enviado = emailService.enviarComprobantesPago(pago, emailCliente, nombreCliente, concepto);
            pago.setCorreoEnviado(enviado);
        } else {
            pago.setEstado("RECHAZADO");
        }

        return pagoRepository.save(pago);
    }
}