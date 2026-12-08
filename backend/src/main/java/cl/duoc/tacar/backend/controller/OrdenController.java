package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.*;
import cl.duoc.tacar.backend.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordenes")
@Tag(name = "Orden", description = "Gestión de órdenes de compra y sus estados")
public class OrdenController {

    private final OrdenService ordenService;

    private final EstadoOrdenService estadoOrdenService;

    OrdenController(OrdenService ordenService, EstadoOrdenService estadoOrdenService) {
        this.ordenService = ordenService;
        this.estadoOrdenService = estadoOrdenService;
    }

    // --- ENDPOINTS DE ORDEN ---

    @GetMapping
    @Operation(summary = "Listar todas las órdenes")
    public List<Orden> listarOrdenes() {
        return ordenService.obtenerTodas();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener una orden por su ID")
    public ResponseEntity<Orden> obtenerPorId(@PathVariable Long id) {
        return ordenService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/usuario/{usuarioId}")
    @Operation(summary = "Listar órdenes de un usuario específico")
    public List<Orden> listarPorUsuario(@PathVariable Long usuarioId) {
        return ordenService.obtenerPorUsuario(usuarioId);
    }

    @PostMapping
    @Operation(summary = "Crear una nueva orden")
    public Orden crearOrden(@RequestBody Orden orden) {
        return ordenService.guardar(orden);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar una orden existente")
    public ResponseEntity<Orden> actualizarOrden(@PathVariable Long id, @RequestBody Orden orden) {
        return ordenService.obtenerPorId(id)
                .map(existente -> {
                    orden.setId(Math.toIntExact(id));
                    return ResponseEntity.ok(ordenService.guardar(orden));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar una orden por ID")
    public ResponseEntity<Void> eliminarOrden(@PathVariable Long id) {
        if (ordenService.obtenerPorId(id).isPresent()) {
            ordenService.eliminar(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // --- ENDPOINTS DE ESTADO ORDEN (Integrados en el mismo Controller) ---

    @GetMapping("/estados")
    @Operation(summary = "Listar todos los estados de orden disponibles")
    public List<EstadoOrden> listarEstadosOrden() {
        return estadoOrdenService.obtenerTodos();
    }

    @PostMapping("/estados")
    @Operation(summary = "Crear un nuevo estado de orden")
    public EstadoOrden crearEstadoOrden(@RequestBody EstadoOrden estadoOrden) {
        return estadoOrdenService.guardar(estadoOrden);
    }
}