package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.Cotizacion;
import cl.duoc.tacar.backend.service.CotizacionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cotizaciones")
@Tag(name = "Cotizaciones", description = "Gestión de solicitudes a medida y aprobación de montos")
public class CotizacionController {

    private final CotizacionService cotizacionService;

    public CotizacionController(CotizacionService cotizacionService) {
        this.cotizacionService = cotizacionService;
    }

    @GetMapping
    @Operation(summary = "Listar todas las cotizaciones (Panel ADMIN)")
    public ResponseEntity<List<Cotizacion>> listarTodas() {
        return ResponseEntity.ok(cotizacionService.listarTodas());
    }

    @GetMapping("/usuario/{usuarioId}")
    @Operation(summary = "Listar cotizaciones de un cliente")
    public ResponseEntity<List<Cotizacion>> listarPorUsuario(@PathVariable Integer usuarioId) {
        return ResponseEntity.ok(cotizacionService.listarPorUsuario(usuarioId));
    }

    @PostMapping("/usuario/{usuarioId}/servicio/{servicioId}")
    @Operation(summary = "Cliente envía solicitud de cotización con medidas y dirección")
    public ResponseEntity<Cotizacion> solicitarCotizacion(
            @PathVariable Integer usuarioId,
            @PathVariable Integer servicioId,
            @RequestBody Cotizacion solicitud) {
        Cotizacion creada = cotizacionService.crearSolicitud(usuarioId, servicioId, solicitud);
        return ResponseEntity.status(HttpStatus.CREATED).body(creada);
    }

    @PutMapping("/{id}/tasar")
    @Operation(summary = "Administrador fija precio final de la cotización")
    public ResponseEntity<Cotizacion> tasarCotizacion(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> body) {
        Integer monto = body.get("montoCotizado") != null ? Integer.valueOf(body.get("montoCotizado").toString()) : null;
        String respuesta = (String) body.get("respuestaAdmin");
        String estado = (String) body.get("estado");

        Cotizacion actualizada = cotizacionService.responderCotizacion(id, monto, respuesta, estado);
        return ResponseEntity.ok(actualizada);
    }
}