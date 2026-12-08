package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.*;
import cl.duoc.tacar.backend.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DetalleOrdenService {

    private final DetalleOrdenRepository detalleOrdenRepository;

    DetalleOrdenService(DetalleOrdenRepository detalleOrdenRepository) {
        this.detalleOrdenRepository = detalleOrdenRepository;
    }

    public List<DetalleOrden> obtenerTodos() {
        return detalleOrdenRepository.findAll();
    }

    public Optional<DetalleOrden> obtenerPorId(Long id) {
        return detalleOrdenRepository.findById(id);
    }

    public List<DetalleOrden> obtenerPorOrdenId(Long ordenId) {
        return detalleOrdenRepository.findByOrdenId(ordenId);
    }

    public DetalleOrden guardar(DetalleOrden detalleOrden) {
        return detalleOrdenRepository.save(detalleOrden);
    }

    public void eliminar(Long id) {
        detalleOrdenRepository.deleteById(id);
    }
}