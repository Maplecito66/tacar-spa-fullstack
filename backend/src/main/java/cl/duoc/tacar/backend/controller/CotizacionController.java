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
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import cl.duoc.tacar.backend.service.AdjuntoCotizacionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ContentDisposition;
import java.nio.charset.StandardCharsets;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Encoding;
import org.springframework.core.task.TaskRejectedException;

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
    private final AdjuntoCotizacionService adjuntoService;

    public CotizacionController(
            CotizacionService cotizacionService,
            UsuarioRepository usuarioRepository,
            EmailService emailService,
            AdjuntoCotizacionService adjuntoService) {

        this.cotizacionService = cotizacionService;
        this.usuarioRepository = usuarioRepository;
        this.emailService = emailService;
        this.adjuntoService = adjuntoService;
    }

    private boolean programarCorreo(Cotizacion cotizacion) {

        if (!emailService.notificacionesActivas()) {
            return false;
        }

        try {
            emailService.enviarCotizacionAsync(cotizacion);
            return true;

        } catch (TaskRejectedException e) {
            return false;
        }
    }

    // Solicitud pública sin cuenta ni catálogo
    @PostMapping("/publica")
    @Operation(summary = "Solicitar cotización sin registrarse")
    public ResponseEntity<Confirmacion> solicitarPublica(
            @RequestBody Solicitud solicitud) {

        Cotizacion creada = cotizacionService
                .crearSolicitudPublica(solicitud.toEntity());

        boolean correoProgramado = programarCorreo(creada);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new Confirmacion(
                        creada.getId(),
                        creada.getEstado(),
                        "Cotización registrada correctamente",
                        correoProgramado
                ));
    }

    @PostMapping(
            value = "/publica/adjuntos",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @Operation(
            summary = "Solicitar cotización con imágenes de referencia",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(
                            mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                            encoding = @Encoding(
                                    name = "solicitud",
                                    contentType = MediaType.APPLICATION_JSON_VALUE
                            )
                    )
            )
    )
    public ResponseEntity<Confirmacion> solicitarConAdjuntos(
            @RequestPart("solicitud") Solicitud solicitud,
            @RequestPart(value = "archivos", required = false)
            List<MultipartFile> archivos) {

        Cotizacion creada = cotizacionService
                .crearSolicitudConAdjuntos(
                        solicitud.toEntity(),
                        archivos
                );

        boolean correoProgramado = programarCorreo(creada);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new Confirmacion(
                        creada.getId(),
                        creada.getEstado(),
                        "Cotización registrada correctamente",
                        correoProgramado
                ));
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

    @PostMapping("/usuario/{usuarioId}/rapida")
    @Operation(summary = "Registrar cotización rápida de un cliente")
    public ResponseEntity<Confirmacion> solicitarRapida(

            @PathVariable Integer usuarioId,
            @RequestBody Solicitud solicitud,
            Authentication auth) {

        verificarAccesoUsuario(usuarioId, auth);

        Cotizacion creada = cotizacionService.crearSolicitud(
                usuarioId,
                null,
                solicitud.toEntity()
        );

        boolean correoProgramado = programarCorreo(creada);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new Confirmacion(
                        creada.getId(),
                        creada.getEstado(),
                        "Cotización registrada correctamente",
                        correoProgramado
                ));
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

    @GetMapping("/{id}/adjuntos")
    @Operation(summary = "Consultar imágenes de una cotización")
    public ResponseEntity<List<AdjuntoCotizacionService.AdjuntoVista>>
    listarAdjuntos(
            @PathVariable Integer id,
            Authentication auth) {

        verificarAdmin(auth);

        cotizacionService.buscarPorId(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cotización no encontrada"));

        return ResponseEntity.ok(
                adjuntoService.listarAdjuntos(id));
    }

    @GetMapping("/{id}/adjuntos/{adjuntoId}")
    @Operation(summary = "Descargar imagen de referencia")
    public ResponseEntity<byte[]> descargarAdjunto(
            @PathVariable Integer id,
            @PathVariable Integer adjuntoId,
            Authentication auth) {

        verificarAdmin(auth);

        var archivo = adjuntoService.descargar(id, adjuntoId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        archivo.tipoContenido()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(
                                        archivo.nombre(),
                                        StandardCharsets.UTF_8)
                                .build().toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(archivo.contenido());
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
            String mensaje,
            boolean correoProgramado) {}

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