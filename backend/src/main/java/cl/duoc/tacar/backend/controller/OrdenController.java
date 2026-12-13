package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.DetalleOrden;
import cl.duoc.tacar.backend.model.EstadoOrden;
import cl.duoc.tacar.backend.model.Orden;
import cl.duoc.tacar.backend.model.ServicioHerreria;
import cl.duoc.tacar.backend.model.Usuario;
import cl.duoc.tacar.backend.repository.DetalleOrdenRepository;
import cl.duoc.tacar.backend.repository.EstadoOrdenRepository;
import cl.duoc.tacar.backend.repository.ServicioHerreriaRepository;
import cl.duoc.tacar.backend.repository.UsuarioRepository;
import cl.duoc.tacar.backend.service.OrdenService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ordenes")
public class OrdenController {

    private final OrdenService ordenService;
    private final UsuarioRepository usuarioRepository;
    private final EstadoOrdenRepository estadoOrdenRepository;
    private final ServicioHerreriaRepository servicioHerreriaRepository;
    private final DetalleOrdenRepository detalleOrdenRepository;

    public OrdenController(
            OrdenService ordenService,
            UsuarioRepository usuarioRepository,
            EstadoOrdenRepository estadoOrdenRepository,
            ServicioHerreriaRepository servicioHerreriaRepository,
            DetalleOrdenRepository detalleOrdenRepository) {
        this.ordenService = ordenService;
        this.usuarioRepository = usuarioRepository;
        this.estadoOrdenRepository = estadoOrdenRepository;
        this.servicioHerreriaRepository = servicioHerreriaRepository;
        this.detalleOrdenRepository = detalleOrdenRepository;
    }

    @GetMapping
    public ResponseEntity<List<Orden>> listarOrdenes(
            @RequestParam(name = "usuario_id", required = false) Long usuarioId) {
        if (usuarioId != null) {
            return ResponseEntity.ok(ordenService.obtenerPorUsuario(usuarioId));
        }
        return ResponseEntity.ok(ordenService.obtenerTodas());
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Orden>> listarOrdenesPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(ordenService.obtenerPorUsuario(usuarioId));
    }

    @GetMapping("/estados")
    public ResponseEntity<List<EstadoOrden>> listarEstados() {
        return ResponseEntity.ok(estadoOrdenRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Orden> obtenerOrdenPorId(@PathVariable Long id) {
        return ordenService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> crearOrden(@RequestBody Map<String, Object> body) {
        try {
            Integer usuarioId = null;
            if (body.get("usuario_id") != null) {
                usuarioId = Integer.valueOf(body.get("usuario_id").toString());
            } else if (body.get("usuarioId") != null) {
                usuarioId = Integer.valueOf(body.get("usuarioId").toString());
            } else if (body.get("usuario") instanceof Map<?, ?> usuarioMap && usuarioMap.get("id") != null) {
                usuarioId = Integer.valueOf(usuarioMap.get("id").toString());
            }

            if (usuarioId == null) {
                Map<String, String> err = new HashMap<>();
                err.put("mensaje", "El usuario_id es obligatorio para crear la orden.");
                return ResponseEntity.badRequest().body(err);
            }

            Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);
            if (usuario == null) {
                Map<String, String> err = new HashMap<>();
                err.put("mensaje", "Usuario no encontrado.");
                return ResponseEntity.badRequest().body(err);
            }

            Orden nuevaOrden = new Orden();
            nuevaOrden.setUsuario(usuario);
            nuevaOrden.setFecha(LocalDateTime.now());

            BigDecimal total = body.get("total") != null
                    ? new BigDecimal(body.get("total").toString())
                    : BigDecimal.ZERO;
            nuevaOrden.setTotal(total);

            StringBuilder direccionCompleta = new StringBuilder();
            if (body.get("direccionEntrega") != null && !body.get("direccionEntrega").toString().isBlank()) {
                direccionCompleta.append(body.get("direccionEntrega").toString().trim());
            }
            if (body.get("comunaEntrega") != null && !body.get("comunaEntrega").toString().isBlank()) {
                if (!direccionCompleta.isEmpty()) direccionCompleta.append(", ");
                direccionCompleta.append(body.get("comunaEntrega").toString().trim());
            }
            if (body.get("telefonoContacto") != null && !body.get("telefonoContacto").toString().isBlank()) {
                if (!direccionCompleta.isEmpty()) direccionCompleta.append(" | Tel: ");
                direccionCompleta.append(body.get("telefonoContacto").toString().trim());
            }
            if (body.get("notas") != null && !body.get("notas").toString().isBlank()) {
                if (!direccionCompleta.isEmpty()) direccionCompleta.append(" | Notas: ");
                direccionCompleta.append(body.get("notas").toString().trim());
            }

            String dirFinal = direccionCompleta.toString();
            if (dirFinal.length() > 255) {
                dirFinal = dirFinal.substring(0, 255);
            }
            nuevaOrden.setDireccionEntrega(dirFinal);

            EstadoOrden estadoInicial = estadoOrdenRepository.findById(1L)
                    .orElseGet(() -> estadoOrdenRepository.findAll().stream().findFirst().orElse(null));

            if (estadoInicial == null) {
                Map<String, String> err = new HashMap<>();
                err.put("mensaje", "No existe un estado inicial de orden configurado en la base de datos.");
                return ResponseEntity.internalServerError().body(err);
            }
            nuevaOrden.setEstadoOrden(estadoInicial);

            Orden ordenGuardada = ordenService.guardar(nuevaOrden);

            if (body.get("items") instanceof List<?> itemsList) {
                for (Object itemObj : itemsList) {
                    if (itemObj instanceof Map<?, ?> itemMap) {
                        Object rawSrvId = itemMap.get("servicio_id") != null
                                ? itemMap.get("servicio_id")
                                : itemMap.get("servicioId");

                        if (rawSrvId != null) {
                            Integer srvId = Integer.valueOf(rawSrvId.toString());
                            ServicioHerreria servicio = servicioHerreriaRepository.findById(srvId).orElse(null);

                            if (servicio != null) {
                                int cantidad = itemMap.get("cantidad") != null
                                        ? Integer.parseInt(itemMap.get("cantidad").toString())
                                        : 1;

                                BigDecimal precioUnit = itemMap.get("precio_unitario") != null
                                        ? new BigDecimal(itemMap.get("precio_unitario").toString())
                                        : (servicio.getPrecioBase() != null
                                                ? BigDecimal.valueOf(servicio.getPrecioBase())
                                                : BigDecimal.ZERO);

                                DetalleOrden detalle = new DetalleOrden();
                                detalle.setOrden(ordenGuardada);
                                detalle.setServicio(servicio);
                                detalle.setCantidad(cantidad);
                                detalle.setPrecioUnitario(precioUnit);
                                detalleOrdenRepository.save(detalle);
                            }
                        }
                    }
                }
            }

            return ResponseEntity.ok(ordenGuardada);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("mensaje", "Error al procesar la orden: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Orden> actualizarOrden(@PathVariable Long id, @RequestBody Orden ordenActualizada) {
        return ordenService.obtenerPorId(id)
                .map(ordenExistente -> {
                    if (ordenActualizada.getEstadoOrden() != null) {
                        ordenExistente.setEstadoOrden(ordenActualizada.getEstadoOrden());
                    }
                    if (ordenActualizada.getDireccionEntrega() != null) {
                        ordenExistente.setDireccionEntrega(ordenActualizada.getDireccionEntrega());
                    }
                    if (ordenActualizada.getTotal() != null) {
                        ordenExistente.setTotal(ordenActualizada.getTotal());
                    }
                    return ResponseEntity.ok(ordenService.guardar(ordenExistente));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarOrden(@PathVariable Long id) {
        if (ordenService.obtenerPorId(id).isPresent()) {
            ordenService.eliminar(id);
            Map<String, String> res = new HashMap<>();
            res.put("mensaje", "Orden eliminada correctamente.");
            return ResponseEntity.ok(res);
        }
        return ResponseEntity.notFound().build();
    }
}