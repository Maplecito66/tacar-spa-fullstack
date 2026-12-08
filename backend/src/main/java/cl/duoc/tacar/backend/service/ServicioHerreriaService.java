package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.Reporte;
import cl.duoc.tacar.backend.model.ServicioHerreria;
import cl.duoc.tacar.backend.repository.ReporteRepository;
import cl.duoc.tacar.backend.repository.ServicioHerreriaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ServicioHerreriaService {

    private final ServicioHerreriaRepository servicioRepository;
    private final ReporteRepository reporteRepository;

    public ServicioHerreriaService(ServicioHerreriaRepository servicioRepository, ReporteRepository reporteRepository) {
        this.servicioRepository = servicioRepository;
        this.reporteRepository = reporteRepository;
    }

    public List<ServicioHerreria> findAll() {
        return servicioRepository.findAll();
    }

    public List<ServicioHerreria> findAllAdmin() {
        return servicioRepository.findAllByOrderByIdDesc();
    }

    public Optional<ServicioHerreria> findById(Integer id) {
        return servicioRepository.findById(id);
    }

    public List<ServicioHerreria> findByCategoria(String categoria) {
        return servicioRepository.findByCategoriaNombreOrId(categoria);
    }

    public ServicioHerreria create(ServicioHerreria servicio) {
        if (servicio.getCategoria() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe asignar una categoría válida.");
        }
        if (servicio.getImagen() == null || servicio.getImagen().trim().isEmpty()) {
            servicio.setImagen("https://via.placeholder.com/400x300?text=Servicio+Herreria");
        }
        servicio.setId(null);
        ServicioHerreria creado = servicioRepository.save(servicio);

        registrarReporte("Servicio", "Nuevo", "Se creó el servicio " + creado.getNombre() + " (ID: " + creado.getId() + ")");
        return creado;
    }

    public Optional<ServicioHerreria> update(Integer id, ServicioHerreria servicio) {
        return servicioRepository.findById(id).map(existing -> {
            existing.setNombre(servicio.getNombre());
            existing.setDescripcion(servicio.getDescripcion());
            existing.setPrecioBase(servicio.getPrecioBase());
            existing.setUnidadCobro(servicio.getUnidadCobro());
            existing.setEsCotizable(servicio.getEsCotizable());
            if (servicio.getImagen() != null && !servicio.getImagen().trim().isEmpty()) {
                existing.setImagen(servicio.getImagen());
            }
            existing.setCategoria(servicio.getCategoria());

            ServicioHerreria actualizado = servicioRepository.save(existing);
            registrarReporte("Servicio", "Editar", "Se actualizó el servicio " + actualizado.getNombre() + " (ID: " + actualizado.getId() + ")");
            return actualizado;
        });
    }

    public boolean delete(Integer id) {
        if (!servicioRepository.existsById(id)) return false;
        servicioRepository.deleteById(id);
        registrarReporte("Servicio", "Eliminar", "Se eliminó el servicio con ID: " + id);
        return true;
    }

    private void registrarReporte(String tipo, String especialidad, String descripcion) {
        Reporte reporte = new Reporte();
        reporte.setTipoReporte(tipo);
        reporte.setEspecialidad(especialidad);
        reporte.setDescripcion(descripcion);
        reporte.setFecha(LocalDateTime.now());
        reporteRepository.save(reporte);
    }
}