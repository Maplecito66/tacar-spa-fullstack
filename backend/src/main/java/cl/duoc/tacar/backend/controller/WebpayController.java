package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.PagoTransferencia;
import cl.duoc.tacar.backend.service.WebpayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/webpay")
@Tag(name = "Webpay Plus", description = "Inicio y confirmacion segura de pagos con Transbank")
public class WebpayController {

    private final WebpayService webpayService;

    public WebpayController(WebpayService webpayService) {
        this.webpayService = webpayService;
    }

    @PostMapping("/iniciar")
    @Operation(summary = "Genera token_ws en Transbank leyendo el monto directo de la BD")
    public ResponseEntity<?> iniciarPago(@RequestBody Map<String, Object> payload) {
        String tipo = (String) payload.get("tipo");
        Integer idReferencia = Integer.valueOf(payload.get("idReferencia").toString());
        Map<String, Object> respuesta = webpayService.iniciarTransaccion(tipo, idReferencia);
        return ResponseEntity.ok(respuesta);
    }

    @PostMapping("/confirmar")
    @Operation(summary = "Confirma el token_ws devuelto por Webpay y envia boleta por correo")
    public ResponseEntity<?> confirmarPago(@RequestBody Map<String, String> payload) {
        String tokenWs = payload.get("token_ws");
        PagoTransferencia resultado = webpayService.confirmarTransaccion(tokenWs);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("id", resultado.getId());
        respuesta.put("estado", resultado.getEstado());
        respuesta.put("buyOrder", resultado.getBuyOrder());
        respuesta.put("monto", resultado.getMonto());
        respuesta.put("codigoAutorizacion", resultado.getCodigoAutorizacion());
        respuesta.put("ultimosDigitosTarjeta", resultado.getUltimosDigitosTarjeta());
        respuesta.put("correoEnviado", resultado.getCorreoEnviado());

        return ResponseEntity.ok(respuesta);
    }
}