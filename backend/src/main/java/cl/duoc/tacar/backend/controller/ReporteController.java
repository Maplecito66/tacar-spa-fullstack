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
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import cl.duoc.tacar.backend.repository.DetalleOrdenRepository;
import java.math.BigDecimal;

import java.util.ArrayList;
import java.util.Locale;
import java.util.Comparator;
import java.time.LocalDateTime;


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
    @Autowired
    private OrdenService ordenService;

    @Autowired
    private CotizacionService cotizacionService;

    @Autowired
    private DetalleOrdenRepository detalleOrdenRepository;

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
    // Exportar reportes comerciales

    @GetMapping("/exportar/{tipo}")
    @Operation(summary = "Exportar reporte comercial a Excel")
    public ResponseEntity<InputStreamResource> exportarComercial(

            @PathVariable("tipo") String tipo,

            @RequestParam(
                    name = "busqueda",
                    defaultValue = ""
            ) String busqueda,

            @RequestParam(
                    name = "estado",
                    defaultValue = "Todos"
            ) String estado,

            @RequestParam(
                    name = "mes",
                    defaultValue = ""
            ) String mes,

            Authentication auth

    ) throws IOException {

        // Seguridad: únicamente administradores

        boolean esAdmin = auth != null
                && auth.isAuthenticated()
                && auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_ADMIN")
                        || a.getAuthority().equals("ADMIN")
        );

        if (!esAdmin) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acceso exclusivo de administración"
            );

        }

        List<Object[]> filas = new ArrayList<>();
        List<Object[]> detalles = new ArrayList<>();

        String[] columnas;

        String titulo;

        String nombreArchivo;

        int columnaMonto;

        if (tipo.equals("cotizaciones")) {

            titulo = "Reporte de cotizaciones";
            nombreArchivo = "Reporte_Cotizaciones_TACAR.xlsx";

            columnas = new String[] {
                    "ID",
                    "Cliente",
                    "Proyecto",
                    "Comuna",
                    "Fecha",
                    "Presupuesto",
                    "Estado",
                    "Correo",
                    "Teléfono",
                    "Servicio",
                    "Dirección de obra",
                    "Ancho (m)",
                    "Alto (m)",
                    "Descripción del cliente",
                    "Respuesta administrativa"
            };

            columnaMonto = 5;

            List<Cotizacion> cotizaciones =
                    cotizacionService.listarTodas();

            for (Cotizacion c : cotizaciones) {

                if (!coincideFiltro(
                        busqueda,
                        estado,
                        mes,
                        c.getEstado(),
                        c.getFechaSolicitud(),
                        c.getId(),
                        c.getNombreContacto(),
                        c.getTipoProyecto()
                )) {
                    continue;
                }

                filas.add(new Object[] {

                        c.getId(),
                        c.getNombreContacto(),
                        c.getTipoProyecto(),
                        c.getComuna(),
                        c.getFechaSolicitud(),
                        c.getMontoCotizado(),
                        c.getEstado(),
                        c.getEmailContacto(),
                        c.getTelefonoContacto(),
                        c.getServicio() != null
                                ? c.getServicio().getNombre() : "",
                        c.getDireccionObra(),
                        c.getAnchoMetros(),
                        c.getAltoMetros(),
                        c.getDetalleCliente(),
                        c.getRespuestaAdmin()

                });

            }

        } else if (
                tipo.equals("ventas") ||
                        tipo.equals("ordenes")
        ) {

            boolean esVenta = tipo.equals("ventas");

            titulo = esVenta
                    ? "Reporte de ventas"
                    : "Reporte de órdenes";

            nombreArchivo = esVenta
                    ? "Reporte_Ventas_TACAR.xlsx"
                    : "Reporte_Ordenes_TACAR.xlsx";

            columnas = new String[] {
                    "ID",
                    "Cliente",
                    "Fecha",
                    "Dirección de entrega",
                    "Total",
                    "Estado"
            };

            columnaMonto = 4;

            List<String> estadosPagados = List.of(
                    "PAGADO",
                    "EN_FABRICACION",
                    "LISTO_ENTREGA",
                    "ENTREGADO"
            );

            List<Orden> ordenes =
                    ordenService.obtenerTodas();

            for (Orden o : ordenes) {

                String estadoOrden =
                        o.getEstadoOrden() == null
                                ? ""
                                : o.getEstadoOrden().getNombreEstado();

                String cliente =
                        o.getUsuario() == null
                                ? ""
                                : o.getUsuario().getNombre();

                // En ventas excluimos órdenes canceladas
                // y pendientes de pago.

                if (esVenta &&
                        !estadosPagados.contains(estadoOrden)) {

                    continue;

                }

                if (!coincideFiltro(
                        busqueda,
                        estado,
                        mes,
                        estadoOrden,
                        o.getFecha(),
                        o.getId(),
                        cliente
                )) {
                    continue;
                }

                filas.add(new Object[] {

                        o.getId(),
                        cliente,
                        o.getFecha(),
                        o.getDireccionEntrega(),
                        o.getTotal(),
                        estadoOrden

                });

                // Solo incluir productos de órdenes que superaron los filtros.
                List<DetalleOrden> productos = detalleOrdenRepository
                        .findByOrdenId(o.getId().longValue());

                for (DetalleOrden d : productos) {
                    BigDecimal subtotal = d.getPrecioUnitario()
                            .multiply(BigDecimal.valueOf(d.getCantidad()));

                    detalles.add(new Object[] {
                            o.getId(),
                            cliente,
                            d.getServicio() != null
                                    ? d.getServicio().getNombre() : "",
                            d.getCantidad(),
                            d.getPrecioUnitario(),
                            subtotal,
                            estadoOrden
                    });
                }

            }

        } else {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tipo de reporte no válido"
            );

        }

        // Ordenar del registro más reciente al más antiguo

        filas.sort(
                Comparator.comparingInt(
                        (Object[] fila) ->
                                ((Number) fila[0]).intValue()
                ).reversed()
        );

        detalles.sort(
                Comparator.comparingInt(
                        (Object[] fila) -> ((Number) fila[0]).intValue()
                ).reversed()
        );

        ByteArrayInputStream archivo =
                ExcelGenerator.reporteComercialToExcel(
                        titulo,
                        columnas,
                        filas,
                        columnaMonto,
                        tipo.equals("cotizaciones") ? null : detalles
                );

        return ResponseEntity.ok()

                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=" + nombreArchivo
                )

                .contentType(
                        MediaType.parseMediaType(
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        )
                )

                .body(new InputStreamResource(archivo));

    }

// Aplicar los mismos filtros utilizados en React

    private boolean coincideFiltro(
            String busqueda,
            String estado,
            String mes,
            String estadoRegistro,
            LocalDateTime fecha,
            Object... valores
    ) {

        boolean coincideEstado =
                "Todos".equals(estado)
                        || estado.equals(estadoRegistro);

        boolean coincideMes =
                mes.isBlank()
                        || (fecha != null
                        && fecha.toString().startsWith(mes));

        String texto = busqueda
                .trim()
                .toLowerCase(Locale.ROOT);

        boolean coincideBusqueda = texto.isEmpty();

        for (Object valor : valores) {

            if (valor != null &&
                    valor.toString()
                            .toLowerCase(Locale.ROOT)
                            .contains(texto)) {

                coincideBusqueda = true;

                break;

            }

        }

        return coincideEstado
                && coincideMes
                && coincideBusqueda;

    }
}
