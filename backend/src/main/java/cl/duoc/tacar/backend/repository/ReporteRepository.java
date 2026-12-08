package cl.duoc.tacar.backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import cl.duoc.tacar.backend.model.Reporte;


public interface ReporteRepository extends JpaRepository<Reporte, Integer> {
    List<Reporte> findAllByOrderByFechaDesc();
}