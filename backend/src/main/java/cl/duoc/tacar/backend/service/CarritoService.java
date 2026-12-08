package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.Carrito;
import cl.duoc.tacar.backend.model.ServicioHerreria;
import cl.duoc.tacar.backend.model.Usuario;
import cl.duoc.tacar.backend.repository.CarritoRepository;
import cl.duoc.tacar.backend.repository.ServicioHerreriaRepository;
import cl.duoc.tacar.backend.repository.UsuarioRepository;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class CarritoService {

    private final CarritoRepository carritoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ServicioHerreriaRepository servicioHerreriaRepository;

    public CarritoService(CarritoRepository carritoRepository, 
                          UsuarioRepository usuarioRepository, 
                          ServicioHerreriaRepository servicioHerreriaRepository) {
        this.carritoRepository = carritoRepository;
        this.usuarioRepository = usuarioRepository;
        this.servicioHerreriaRepository = servicioHerreriaRepository;
    }

    public List<Carrito> findByUsuario(Integer usuarioId) {
        return carritoRepository.findByUsuarioId(usuarioId);
    }

    public Carrito addProducto(Integer usuarioId, Integer servicioId, Integer cantidad) {
        int cantidadFinal = (cantidad != null && cantidad > 0) ? cantidad : 1;

        Optional<Carrito> existente = carritoRepository.findByUsuarioIdAndServicioId(usuarioId, servicioId);

        if (existente.isPresent()) {
            Carrito item = existente.get();
            item.setCantidad(item.getCantidad() + cantidadFinal);
            return carritoRepository.save(item);
        } else {
            Usuario usuario = usuarioRepository.findById(usuarioId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
            ServicioHerreria servicio = servicioHerreriaRepository.findById(servicioId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio de herrería no encontrado"));

            Carrito nuevo = new Carrito();
            nuevo.setUsuario(usuario);
            nuevo.setServicio(servicio);
            nuevo.setCantidad(cantidadFinal);
            return carritoRepository.save(nuevo);
        }
    }

    public Optional<Carrito> updateCantidad(Integer id, Integer usuarioId, Integer cantidad) {
        if (cantidad == null || cantidad <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad debe ser mayor a 0.");
        }

        Optional<Carrito> itemOpt = (usuarioId != null) 
                ? carritoRepository.findByUsuarioIdAndServicioId(usuarioId, id).or(() -> carritoRepository.findById(id)) 
                : carritoRepository.findById(id);

        return itemOpt.map(item -> {
            item.setCantidad(cantidad);
            return carritoRepository.save(item);
        });
    }

    public boolean deleteItem(Integer id, Integer usuarioId) {
        if (usuarioId != null) {
            Optional<Carrito> item = carritoRepository.findByUsuarioIdAndServicioId(usuarioId, id);
            if (item.isPresent()) {
                carritoRepository.delete(item.get());
                return true;
            }
        }

        if (carritoRepository.existsById(id)) {
            carritoRepository.deleteById(id);
            return true;
        }

        return false;
    }

    public boolean vaciarCarrito(Integer usuarioId) {
        if (usuarioId == null) {
            return false;
        }
        carritoRepository.deleteByUsuarioId(usuarioId);
        return true;
    }
}