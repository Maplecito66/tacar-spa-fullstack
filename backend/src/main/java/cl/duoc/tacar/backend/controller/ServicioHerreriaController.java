package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.ServicioHerreria;
import cl.duoc.tacar.backend.service.ServicioHerreriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Tag(name = "Servicios Herrería", description = "Catálogo de estructuras metálicas, rejas y portones")
public class ServicioHerreriaController {

    private final ServicioHerreriaService servicioHerreriaService;

    public ServicioHerreriaController(ServicioHerreriaService servicioHerreriaService) {
        this.servicioHerreriaService = servicioHerreriaService;
    }

    @GetMapping("/servicios")
    @Operation(summary = "Listar todos los servicios públicos")
    public ResponseEntity<List<ServicioHerreria>> obtenerServicios() {
        return ResponseEntity.ok(servicioHerreriaService.findAll());
    }

    @GetMapping("/admin/servicios")
    @Operation(summary = "Listar servicios ordenados para el panel administrador")
    public ResponseEntity<List<ServicioHerreria>> obtenerServiciosAdmin() {
        return ResponseEntity.ok(servicioHerreriaService.findAllAdmin());
    }

    @GetMapping("/servicios/{id}")
    @Operation(summary = "Obtener detalle de un servicio por ID")
    public ResponseEntity<ServicioHerreria> obtenerPorId(@PathVariable Integer id) {
        return servicioHerreriaService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/servicios/categoria/{categoria}")
    @Operation(summary = "Filtrar servicios por categoría")
    public ResponseEntity<List<ServicioHerreria>> obtenerPorCategoria(@PathVariable String categoria) {
        return ResponseEntity.ok(servicioHerreriaService.findByCategoria(categoria));
    }

    @PostMapping("/servicios")
    @Operation(summary = "Crear nuevo servicio (Solo ADMIN)")
    public ResponseEntity<?> crearServicio(@RequestBody ServicioHerreria servicio) {
        ServicioHerreria nuevo = servicioHerreriaService.create(servicio);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensaje", "Servicio creado con éxito", "id", nuevo.getId()));
    }

    @PutMapping("/servicios/{id}")
    @Operation(summary = "Actualizar servicio existente (Solo ADMIN)")
    public ResponseEntity<?> actualizarServicio(@PathVariable Integer id, @RequestBody ServicioHerreria servicio) {
        return servicioHerreriaService.update(id, servicio)
                .map(s -> ResponseEntity.ok(Map.of("mensaje", "Servicio actualizado correctamente")))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/servicios/{id}")
    @Operation(summary = "Eliminar servicio (Solo ADMIN)")
    public ResponseEntity<?> eliminarServicio(@PathVariable Integer id) {
        try {
            if (!servicioHerreriaService.delete(id)) return ResponseEntity.notFound().build();
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest()
                    .body("No se puede eliminar el servicio porque está asociado a cotizaciones u órdenes activas.");
        }
    }
}