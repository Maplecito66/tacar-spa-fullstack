package cl.duoc.tacar.backend.repository;

import cl.duoc.tacar.backend.model.PagoTransferencia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PagoTransferenciaRepository extends JpaRepository<PagoTransferencia, Integer> {
    Optional<PagoTransferencia> findByTokenWs(String tokenWs);
    Optional<PagoTransferencia> findByBuyOrder(String buyOrder);
}