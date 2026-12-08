package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.Orden;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;


public interface OrdenRepository extends JpaRepository<Orden, Long> {
    List<Orden> findByUsuarioId(Long usuarioId);
}