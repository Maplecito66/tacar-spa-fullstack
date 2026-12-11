package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.Orden;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

public interface OrdenRepository extends JpaRepository<Orden, Long> {

    @Override
    @EntityGraph(attributePaths = {
            "usuario",
            "estadoOrden",
            "detalles",
            "detalles.servicio",
            "detalles.servicio.categoria"
    })
    List<Orden> findAll();

    @Override
    @EntityGraph(attributePaths = {
            "usuario",
            "estadoOrden",
            "detalles",
            "detalles.servicio",
            "detalles.servicio.categoria"
    })
    Optional<Orden> findById(Long id);

    @EntityGraph(attributePaths = {
            "usuario",
            "estadoOrden",
            "detalles",
            "detalles.servicio",
            "detalles.servicio.categoria"
    })
    List<Orden> findByUsuarioId(Long usuarioId);
}