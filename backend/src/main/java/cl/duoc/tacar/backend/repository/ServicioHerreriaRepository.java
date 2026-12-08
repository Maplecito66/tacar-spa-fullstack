package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.ServicioHerreria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ServicioHerreriaRepository extends JpaRepository<ServicioHerreria, Integer> {

    List<ServicioHerreria> findAllByOrderByIdDesc();

    @Query("SELECT s FROM ServicioHerreria s WHERE s.categoria.nombreCategoria = :categoria OR CAST(s.categoria.idCategoria AS string) = :categoria")
    List<ServicioHerreria> findByCategoriaNombreOrId(@Param("categoria") String categoria);
}