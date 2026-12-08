package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.AdjuntoCotizacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdjuntoCotizacionRepository
        extends JpaRepository<AdjuntoCotizacion, Integer> {

    List<AdjuntoCotizacion> findByCotizacionId(Integer cotizacionId);

    long countByCotizacionId(Integer cotizacionId);
}