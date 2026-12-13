
package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.*;
import cl.duoc.tacar.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrdenService {

    private final OrdenRepository ordenRepository;
    private final ReporteRepository reporteRepository;
    private final EstadoOrdenRepository estadoOrdenRepository;

    public OrdenService(
            OrdenRepository ordenRepository,
            ReporteRepository reporteRepository,
            EstadoOrdenRepository estadoOrdenRepository) {

        this.ordenRepository = ordenRepository;
        this.reporteRepository = reporteRepository;
        this.estadoOrdenRepository = estadoOrdenRepository;
    }

    public List<Orden> obtenerTodas() {
        return ordenRepository.findAll();
    }

    public Optional<Orden> obtenerPorId(Long id) {
        return ordenRepository.findById(id);
    }

    public List<Orden> obtenerPorUsuario(Long usuarioId) {
        return ordenRepository.findByUsuarioId(usuarioId);
    }

    public Orden guardar(Orden orden) {
        boolean nueva = orden.getId() == null;

        Orden guardada = ordenRepository.save(orden);

        Reporte reporte = new Reporte();
        reporte.setTipoReporte("Orden");
        reporte.setEspecialidad(nueva ? "Nuevo" : "Editar");

        if (nueva) {
            reporte.setDescripcion(
                "Se registró la orden #" + guardada.getId()
                + " por un total de $" + guardada.getTotal()
            );
        } else {
            String estado = guardada.getEstadoOrden() != null
                ? guardada.getEstadoOrden().getNombreEstado()
                : "Sin estado";

            reporte.setDescripcion(
                "Se actualizó la orden #" + guardada.getId()
                + " al estado " + estado
            );
        }

        reporte.setFecha(LocalDateTime.now());
        reporteRepository.save(reporte);

        return guardada;
    }
    public void registrarResultadoPago(PagoTransferencia pago) {

        Orden orden = pago.getOrden();

        if (orden == null || orden.getEstadoOrden() == null) {
            return;
        }

        String estadoActual = orden.getEstadoOrden().getNombreEstado();
        String nuevoEstado;

        if ("APROBADO".equals(pago.getEstado())) {

            if (!"PENDIENTE_PAGO".equals(estadoActual)
                    && !"PAGO_RECHAZADO".equals(estadoActual)) {
                return;
            }

            nuevoEstado = "PAGADO";

        } else if ("RECHAZADO".equals(pago.getEstado())) {

            if (!"PENDIENTE_PAGO".equals(estadoActual)) {
                return;
            }

            nuevoEstado = "PAGO_RECHAZADO";

        } else {
            return;
        }

        EstadoOrden estado = estadoOrdenRepository.findAll()
                .stream()
                .filter(e -> nuevoEstado.equals(e.getNombreEstado()))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        "Estado no encontrado: " + nuevoEstado));

        orden.setEstadoOrden(estado);

        guardar(orden);
    }

    public void eliminar(Long id) {
        if (ordenRepository.existsById(id)) {
            ordenRepository.deleteById(id);
            ordenRepository.flush();

            Reporte reporte = new Reporte();
            reporte.setTipoReporte("Orden");
            reporte.setEspecialidad("Eliminar");
            reporte.setDescripcion(
                "Se eliminó la orden #" + id
            );
            reporte.setFecha(LocalDateTime.now());

            reporteRepository.save(reporte);
        }
    }
}
