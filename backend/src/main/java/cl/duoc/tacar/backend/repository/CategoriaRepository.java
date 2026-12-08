package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {
    List<Categoria> findAllByIdCategoriaNotNullOrderByIdCategoriaAsc();
}