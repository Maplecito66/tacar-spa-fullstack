package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ComunaRepository extends JpaRepository<Comuna, Integer> {

    List<Comuna> findAllByOrderByNombreComunaAsc();

    @Query("SELECT c FROM Comuna c WHERE c.region.nombreRegion = :region OR CAST(c.region.idRegion AS string) = :region ORDER BY c.nombreComuna ASC")
    List<Comuna> findByRegionNombreOrId(@Param("region") String region);
}