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
    private final OrdenService ordenService;

    @Value("${WEBPAY_URL:https://webpay3gint.transbank.cl/rswebpaytransaction/api/webpay/v1.2/transactions}")
    private String webpayBaseUrl;

    @Value("${WEBPAY_COMMERCE_CODE:597055555532}")
    private String commerceCode;

    @Value("${WEBPAY_API_KEY:579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C}")
    private String apiKey;

    @Value("${FRONTEND_URL:http://localhost:5173}")
    private String frontendUrl;

    public WebpayService(
            PagoTransferenciaRepository pagoRepository,
            CotizacionRepository cotizacionRepository,
            OrdenRepository ordenRepository,
            EmailService emailService,
            OrdenService ordenService) {

        this.pagoRepository = pagoRepository;
        this.cotizacionRepository = cotizacionRepository;
        this.ordenRepository = ordenRepository;
        this.emailService = emailService;
        this.ordenService = ordenService;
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
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Cotización no encontrada"));

            if (!"COTIZADA".equalsIgnoreCase(cotizacion.getEstado())
                    || cotizacion.getMontoCotizado() == null
                    || cotizacion.getMontoCotizado() <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Esta cotización aún no tiene precio aprobado para pago.");
            }

            montoRealBD = cotizacion.getMontoCotizado();

            buyOrder = "COT-" + cotizacion.getId()
                    + "-" + System.currentTimeMillis() % 10000;

        } else if ("ORDEN".equalsIgnoreCase(tipo)) {

            orden = ordenRepository.findById(idReferencia.longValue())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Orden no encontrada"));

            montoRealBD = orden.getTotal().intValue();

            if (montoRealBD <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El monto de la orden debe ser mayor a 0.");
            }

            buyOrder = "ORD-" + orden.getId()
                    + "-" + System.currentTimeMillis() % 10000;

        } else {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tipo de pago inválido (use COTIZACION u ORDEN).");
        }

        String sessionId = "SES-"
                + UUID.randomUUID().toString().substring(0, 8);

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

    // 2. Confirmar transacción al volver de Webpay Plus y disparar correos sin bloquear el pago
    @SuppressWarnings("unchecked")
    public PagoTransferencia confirmarTransaccion(String tokenWs) {

        PagoTransferencia pago = pagoRepository.findByTokenWs(tokenWs)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Token de transacción no encontrado"));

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

        Object rawCode = respuestaCommit != null
                ? respuestaCommit.get("response_code")
                : null;

        Integer responseCode = (rawCode instanceof Number n)
                ? n.intValue()
                : null;

        String status = respuestaCommit != null
                ? (String) respuestaCommit.get("status")
                : null;

        String authCode = respuestaCommit != null
                ? (String) respuestaCommit.get("authorization_code")
                : null;

        Map<String, Object> cardDetail = respuestaCommit != null
                ? (Map<String, Object>) respuestaCommit.get("card_detail")
                : null;

        String cardNumber = cardDetail != null
                ? (String) cardDetail.get("card_number")
                : "XXXX";

        pago.setFechaConfirmacion(LocalDateTime.now());
        pago.setCodigoAutorizacion(authCode);
        pago.setUltimosDigitosTarjeta(cardNumber);

        if (responseCode != null
                && responseCode == 0
                && "AUTHORIZED".equalsIgnoreCase(status)) {

            pago.setEstado("APROBADO");

            // Comunicar el pago aprobado al módulo de órdenes.
            ordenService.registrarResultadoPago(pago);

            String emailCliente = "";
            String nombreCliente = "Cliente";
            String concepto = "Pago Webpay Plus";

            if (pago.getCotizacion() != null) {

                Cotizacion cot = pago.getCotizacion();

                cot.setEstado("PAGADA");
                cotizacionRepository.save(cot);

                if (cot.getUsuario() != null) {

                    emailCliente = cot.getUsuario().getEmail();
                    nombreCliente = cot.getUsuario().getNombre();

                } else if (cot.getEmailContacto() != null) {

                    emailCliente = cot.getEmailContacto();
                    nombreCliente = cot.getNombreContacto();
                }

                String nombreSrv = cot.getServicio() != null
                        ? cot.getServicio().getNombre()
                        : "Proyecto a medida";

                concepto = "Cotización #" + cot.getId()
                        + " - " + nombreSrv;

            } else if (pago.getOrden() != null) {

                Orden ord = pago.getOrden();

                if (ord.getUsuario() != null) {

                    emailCliente = ord.getUsuario().getEmail();
                    nombreCliente = ord.getUsuario().getNombre();
                }

                concepto = "Orden de Servicio #" + ord.getId();
            }

            boolean enviado = false;

            try {

                if (emailCliente != null && !emailCliente.isBlank()) {

                    enviado = emailService.enviarComprobantesPago(
                            pago,
                            emailCliente,
                            nombreCliente,
                            concepto);
                }

            } catch (Exception ex) {

                System.err.println(
                        "⚠️ Pago aprobado en Webpay, pero falló el envío de correo SMTP: "
                                + ex.getMessage());
            }

            pago.setCorreoEnviado(enviado);

        } else {

            pago.setEstado("RECHAZADO");

            // Comunicar el pago rechazado al módulo de órdenes.
            ordenService.registrarResultadoPago(pago);
        }

        return pagoRepository.save(pago);
    }
}