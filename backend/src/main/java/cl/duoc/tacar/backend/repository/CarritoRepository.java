package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.Carrito;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CarritoRepository extends JpaRepository<Carrito, Integer> {

    List<Carrito> findByUsuarioId(Integer usuarioId);

    Optional<Carrito> findByUsuarioIdAndServicioId(Integer usuarioId, Integer servicioId);

    void deleteByUsuarioId(Integer usuarioId);
}