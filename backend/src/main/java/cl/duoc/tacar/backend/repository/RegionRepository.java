package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface RegionRepository extends JpaRepository<Region, Integer> {
    List<Region> findAllByOrderByNombreRegionAsc();
}