package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.EstadoOrden;
import org.springframework.data.jpa.repository.JpaRepository;



public interface EstadoOrdenRepository extends JpaRepository<EstadoOrden, Long> {
}