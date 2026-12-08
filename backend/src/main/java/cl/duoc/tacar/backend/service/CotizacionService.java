package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.Cotizacion;
import cl.duoc.tacar.backend.model.ServicioHerreria;
import cl.duoc.tacar.backend.model.Usuario;
import cl.duoc.tacar.backend.repository.CotizacionRepository;
import cl.duoc.tacar.backend.repository.ServicioHerreriaRepository;
import cl.duoc.tacar.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CotizacionService {

    private final CotizacionRepository cotizacionRepository;
    private final UsuarioRepository usuarioRepository;
    private final ServicioHerreriaRepository servicioRepository;

    public CotizacionService(CotizacionRepository cotizacionRepository,
                             UsuarioRepository usuarioRepository,
                             ServicioHerreriaRepository servicioRepository) {
        this.cotizacionRepository = cotizacionRepository;
        this.usuarioRepository = usuarioRepository;
        this.servicioRepository = servicioRepository;
    }

    public List<Cotizacion> listarTodas() {
        return cotizacionRepository.findAllByOrderByIdDesc();
    }

    public List<Cotizacion> listarPorUsuario(Integer usuarioId) {
        return cotizacionRepository.findByUsuarioIdOrderByIdDesc(usuarioId);
    }

    public Optional<Cotizacion> buscarPorId(Integer id) {
        return cotizacionRepository.findById(id);
    }

    // Cliente solicita cotización (no puede fijar precio)
    public Cotizacion crearSolicitud(Integer usuarioId, Integer servicioId, Cotizacion datos) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        ServicioHerreria servicio = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio no encontrado"));

        Cotizacion nueva = new Cotizacion();
        nueva.setUsuario(usuario);
        nueva.setServicio(servicio);
        nueva.setAnchoMetros(datos.getAnchoMetros());
        nueva.setAltoMetros(datos.getAltoMetros());
        nueva.setDireccionObra(datos.getDireccionObra());
        nueva.setDetalleCliente(datos.getDetalleCliente());
        nueva.setEstado("PENDIENTE_REVISION");
        nueva.setMontoCotizado(null);

        return cotizacionRepository.save(nueva);
    }

    // Solo el ADMIN fija el monto final y habilita el pago
    public Cotizacion responderCotizacion(Integer id, Integer montoCotizado, String respuestaAdmin, String nuevoEstado) {
        Cotizacion cot = cotizacionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cotización no encontrada"));

        if ("COTIZADA".equalsIgnoreCase(nuevoEstado) && (montoCotizado == null || montoCotizado <= 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe ingresar un monto válido mayor a 0.");
        }

        cot.setMontoCotizado(montoCotizado);
        cot.setRespuestaAdmin(respuestaAdmin);
        cot.setEstado(nuevoEstado != null ? nuevoEstado : "COTIZADA");

        return cotizacionRepository.save(cot);
    }
}