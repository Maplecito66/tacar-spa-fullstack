package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.Cotizacion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CotizacionRepository extends JpaRepository<Cotizacion, Integer> {
    List<Cotizacion> findAllByOrderByIdDesc();
    List<Cotizacion> findByUsuarioIdOrderByIdDesc(Integer usuarioId);
}