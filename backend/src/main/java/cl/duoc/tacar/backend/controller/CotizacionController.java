package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.Cotizacion;
import cl.duoc.tacar.backend.repository.UsuarioRepository;
import cl.duoc.tacar.backend.service.CotizacionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import cl.duoc.tacar.backend.service.EmailService;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/cotizaciones")
@Tag(name = "Cotizaciones",
        description = "Gestión de proyectos personalizados TACAR")
public class CotizacionController {

    private final CotizacionService cotizacionService;
    private final UsuarioRepository usuarioRepository;
    private final EmailService emailService;

    public CotizacionController(
            CotizacionService cotizacionService,
            UsuarioRepository usuarioRepository,
            EmailService emailService) {

        this.cotizacionService = cotizacionService;
        this.usuarioRepository = usuarioRepository;
        this.emailService = emailService;
    }

    // Solicitud pública sin cuenta ni catálogo
    @PostMapping("/publica")
    @Operation(summary = "Solicitar cotización sin registrarse")
    public ResponseEntity<Confirmacion> solicitarPublica(
            @RequestBody Solicitud solicitud) {

        Cotizacion creada = cotizacionService
                .crearSolicitudPublica(solicitud.toEntity());

        emailService.enviarNuevaCotizacion(creada);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new Confirmacion(
                        creada.getId(),
                        creada.getEstado(),
                        "Solicitud recibida correctamente"));
    }

    // Panel administrativo
    @GetMapping
    @Operation(summary = "Listar todas las cotizaciones")
    public ResponseEntity<List<CotizacionVista>> listarTodas(
            Authentication auth) {

        verificarAdmin(auth);

        return ResponseEntity.ok(
                cotizacionService.listarTodas().stream()
                        .map(CotizacionVista::desde)
                        .toList());
    }

    // Historial de un cliente registrado
    @GetMapping("/usuario/{usuarioId}")
    @Operation(summary = "Listar cotizaciones de un cliente")
    public ResponseEntity<List<CotizacionVista>> listarPorUsuario(
            @PathVariable Integer usuarioId,
            Authentication auth) {

        verificarAccesoUsuario(usuarioId, auth);

        return ResponseEntity.ok(
                cotizacionService.listarPorUsuario(usuarioId)
                        .stream()
                        .map(CotizacionVista::desde)
                        .toList());
    }

    // Mantener compatibilidad con el catálogo
    @PostMapping("/usuario/{usuarioId}/servicio/{servicioId}")
    @Operation(summary = "Solicitar cotización desde el catálogo")
    public ResponseEntity<CotizacionVista> solicitarCotizacion(
            @PathVariable Integer usuarioId,
            @PathVariable Integer servicioId,
            @RequestBody Solicitud solicitud,
            Authentication auth) {

        verificarAccesoUsuario(usuarioId, auth);

        Cotizacion creada = cotizacionService.crearSolicitud(
                usuarioId,
                servicioId,
                solicitud.toEntity());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CotizacionVista.desde(creada));
    }

    // TACAR establece el presupuesto
    @PutMapping("/{id}/tasar")
    @Operation(summary = "Establecer presupuesto del proyecto")
    public ResponseEntity<CotizacionVista> tasarCotizacion(
            @PathVariable Integer id,
            @RequestBody Presupuesto body,
            Authentication auth) {

        verificarAdmin(auth);

        Cotizacion actualizada =
                cotizacionService.responderCotizacion(
                        id,
                        body.montoCotizado(),
                        body.respuestaAdmin(),
                        body.estado());

        return ResponseEntity.ok(
                CotizacionVista.desde(actualizada));
    }

    // Seguridad
    private boolean esAdmin(Authentication auth) {
        return auth != null
                && auth.isAuthenticated()
                && auth.getAuthorities().stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_ADMIN")
                                || a.getAuthority().equals("ADMIN"));
    }

    private void verificarAdmin(Authentication auth) {
        if (!esAdmin(auth)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acceso exclusivo de administración");
        }
    }

    private void verificarAccesoUsuario(
            Integer usuarioId, Authentication auth) {

        if (esAdmin(auth)) {
            return;
        }

        boolean autorizado = auth != null
                && auth.isAuthenticated()
                && usuarioRepository.findById(usuarioId)
                .map(usuario ->
                        usuario.getEmail().equals(auth.getName()))
                .orElse(false);

        if (!autorizado) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tiene acceso a esta información");
        }
    }

    // Datos permitidos desde el formulario
    public record Solicitud(
            String nombreContacto,
            String telefonoContacto,
            String emailContacto,
            String comuna,
            String tipoProyecto,
            Double anchoMetros,
            Double altoMetros,
            String direccionObra,
            String detalleCliente) {

        public Cotizacion toEntity() {

            Cotizacion cot = new Cotizacion();

            cot.setNombreContacto(nombreContacto);
            cot.setTelefonoContacto(telefonoContacto);
            cot.setEmailContacto(emailContacto);
            cot.setComuna(comuna);
            cot.setTipoProyecto(tipoProyecto);
            cot.setAnchoMetros(anchoMetros);
            cot.setAltoMetros(altoMetros);
            cot.setDireccionObra(direccionObra);
            cot.setDetalleCliente(detalleCliente);

            return cot;
        }
    }

    public record Presupuesto(
            Integer montoCotizado,
            String respuestaAdmin,
            String estado) {}

    public record Confirmacion(
            Integer id,
            String estado,
            String mensaje) {}

    // Respuesta sin contraseñas ni entidades privadas
    public record CotizacionVista(
            Integer id,
            Integer usuarioId,
            Integer servicioId,
            String nombreContacto,
            String telefonoContacto,
            String emailContacto,
            String comuna,
            String tipoProyecto,
            Double anchoMetros,
            Double altoMetros,
            String direccionObra,
            String detalleCliente,
            String respuestaAdmin,
            Integer montoCotizado,
            String estado,
            LocalDateTime fechaSolicitud) {

        public static CotizacionVista desde(Cotizacion c) {

            return new CotizacionVista(
                    c.getId(),
                    c.getUsuario() == null
                            ? null : c.getUsuario().getId(),
                    c.getServicio() == null
                            ? null : c.getServicio().getId(),
                    c.getNombreContacto(),
                    c.getTelefonoContacto(),
                    c.getEmailContacto(),
                    c.getComuna(),
                    c.getTipoProyecto(),
                    c.getAnchoMetros(),
                    c.getAltoMetros(),
                    c.getDireccionObra(),
                    c.getDetalleCliente(),
                    c.getRespuestaAdmin(),
                    c.getMontoCotizado(),
                    c.getEstado(),
                    c.getFechaSolicitud());
        }
    }
}