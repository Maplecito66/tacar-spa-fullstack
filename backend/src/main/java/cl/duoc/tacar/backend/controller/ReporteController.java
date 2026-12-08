package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.*;
import cl.duoc.tacar.backend.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import cl.duoc.tacar.backend.model.ExcelGenerator;
import cl.duoc.tacar.backend.repository.ReporteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;


import java.io.ByteArrayInputStream;
import java.io.IOException;

import java.util.List;


@RestController
@RequestMapping("/api/reportes")
@Tag(name = "Reporte", description = "Auditoría de reportes y estados de reporte")
public class ReporteController {

    private final ReporteService reporteService;

    private final EstadoReporteService estadoReporteService;

    ReporteController(ReporteService reporteService, EstadoReporteService estadoReporteService) {
        this.reporteService = reporteService;
        this.estadoReporteService = estadoReporteService;
    }

    @GetMapping
    @Operation(summary = "Obtener todos los reportes de auditoría")
    public List<Reporte> listarReportes() {
        return reporteService.obtenerTodos();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un reporte por ID")
    public ResponseEntity<Reporte> obtenerPorId(@PathVariable Integer id) {
        return reporteService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar un nuevo reporte")
    public Reporte crearReporte(@RequestBody Reporte reporte) {
        return reporteService.guardar(reporte);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar un reporte por ID")
    public ResponseEntity<Void> eliminarReporte(@PathVariable Integer id) {
        if (reporteService.obtenerPorId(id).isPresent()) {
            reporteService.eliminar(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // --- ENDPOINTS DE ESTADO REPORTE ---

    @GetMapping("/estados")
    @Operation(summary = "Listar todos los estados de reporte (Nuevo, Editar, Eliminar)")
    public List<EstadoReporte> listarEstadosReporte() {
        return estadoReporteService.obtenerTodos();
    }

    @PostMapping("/estados")
    @Operation(summary = "Crear un nuevo estado de reporte")
    public EstadoReporte crearEstadoReporte(@RequestBody EstadoReporte estadoReporte) {
        return estadoReporteService.guardar(estadoReporte);
    }
    @Autowired
        private ReporteRepository reporteRepository;

        @GetMapping("/exportar")
        public ResponseEntity<InputStreamResource> exportarReportes(
                @RequestParam(defaultValue = "Todos") String tipo) throws IOException {

            List<Reporte> registros = reporteRepository.findAll();
            ByteArrayInputStream in = ExcelGenerator.reportesToExcel(registros, tipo);

            HttpHeaders headers = new HttpHeaders();
            headers.add("Content-Disposition", "attachment; filename=Reporte_General_Registros_" + tipo + ".xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(new InputStreamResource(in));
        }
    
}