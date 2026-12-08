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
import java.util.Locale;
import java.util.Optional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional
public class CotizacionService {

    private final CotizacionRepository cotizacionRepository;
    private final UsuarioRepository usuarioRepository;
    private final ServicioHerreriaRepository servicioRepository;
    private final AdjuntoCotizacionService adjuntoService;

    public CotizacionService(
            CotizacionRepository cotizacionRepository,
            UsuarioRepository usuarioRepository,
            ServicioHerreriaRepository servicioRepository,
            AdjuntoCotizacionService adjuntoService) {

        this.cotizacionRepository = cotizacionRepository;
        this.usuarioRepository = usuarioRepository;
        this.servicioRepository = servicioRepository;
        this.adjuntoService = adjuntoService;
    }

    // Listar todas las cotizaciones
    public List<Cotizacion> listarTodas() {
        return cotizacionRepository.findAllByOrderByIdDesc();
    }

    // Listar cotizaciones de un usuario
    public List<Cotizacion> listarPorUsuario(Integer usuarioId) {
        return cotizacionRepository
                .findByUsuarioIdOrderByIdDesc(usuarioId);
    }

    // Buscar cotización por ID
    public Optional<Cotizacion> buscarPorId(Integer id) {
        return cotizacionRepository.findById(id);
    }

    // Solicitud de un visitante sin cuenta
    public Cotizacion crearSolicitudPublica(Cotizacion datos) {
        return crearSolicitud(null, null, datos);
    }

    // Solicitud con usuario y servicio opcionales
    public Cotizacion crearSolicitud(
            Integer usuarioId,
            Integer servicioId,
            Cotizacion datos) {

        Usuario usuario = null;
        ServicioHerreria servicio = null;

        if (usuarioId != null) {
            usuario = usuarioRepository.findById(usuarioId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Usuario no encontrado"));
        }

        if (servicioId != null) {
            servicio = servicioRepository.findById(servicioId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Servicio no encontrado"));
        }

        // Obtener datos de contacto
        String nombre = datos.getNombreContacto();
        String telefono = datos.getTelefonoContacto();
        String email = datos.getEmailContacto();
        String comuna = datos.getComuna();
        String tipoProyecto = datos.getTipoProyecto();

        // Si tiene cuenta, completar los datos faltantes
        if (usuario != null) {
            if (vacio(nombre)) nombre = usuario.getNombre();
            if (vacio(telefono)) telefono = usuario.getTelefono();
            if (vacio(email)) email = usuario.getEmail();
            if (vacio(comuna)) comuna = usuario.getComuna();
        }

        if (vacio(tipoProyecto) && servicio != null) {
            tipoProyecto = servicio.getNombre();
        }

        // Validar información obligatoria
        validarObligatorio(nombre, "nombre", 100);
        validarObligatorio(telefono, "teléfono", 20);
        validarObligatorio(comuna, "comuna", 100);
        validarObligatorio(tipoProyecto, "tipo de proyecto", 150);

        if (vacio(datos.getDetalleCliente())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe describir su idea o proyecto");
        }

        if (!vacio(email) &&
                (email.length() > 150 ||
                        !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Correo electrónico inválido");
        }

        if (datos.getDireccionObra() != null &&
                datos.getDireccionObra().length() > 200) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La dirección es demasiado extensa");
        }

        validarMedida(datos.getAnchoMetros(), "ancho");
        validarMedida(datos.getAltoMetros(), "alto");

        // Crear una solicitud limpia
        Cotizacion nueva = new Cotizacion();

        nueva.setUsuario(usuario);
        nueva.setServicio(servicio);

        nueva.setNombreContacto(nombre.trim());
        nueva.setTelefonoContacto(telefono.trim());
        nueva.setEmailContacto(vacio(email) ? null : email.trim());
        nueva.setComuna(comuna.trim());
        nueva.setTipoProyecto(tipoProyecto.trim());

        nueva.setAnchoMetros(datos.getAnchoMetros());
        nueva.setAltoMetros(datos.getAltoMetros());
        nueva.setDireccionObra(datos.getDireccionObra());
        nueva.setDetalleCliente(datos.getDetalleCliente().trim());

        // El cliente no puede establecer precios ni estados
        nueva.setEstado("PENDIENTE_REVISION");
        nueva.setMontoCotizado(null);
        nueva.setRespuestaAdmin(null);

        return cotizacionRepository.save(nueva);
    }

    // TACAR responde y establece el presupuesto
    public Cotizacion responderCotizacion(
            Integer id,
            Integer montoCotizado,
            String respuestaAdmin,
            String nuevoEstado) {

        Cotizacion cot = cotizacionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cotización no encontrada"));

        if ("PAGADA".equals(cot.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede modificar una cotización pagada");
        }

        String estado = vacio(nuevoEstado)
                ? "COTIZADA"
                : nuevoEstado.trim().toUpperCase(Locale.ROOT);

        if (!List.of("PENDIENTE_REVISION", "COTIZADA", "RECHAZADA")
                .contains(estado)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Estado de cotización inválido");
        }

        if (montoCotizado != null && montoCotizado <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El monto debe ser mayor a 0");
        }

        if ("COTIZADA".equals(estado) && montoCotizado == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe ingresar un monto para el presupuesto");
        }

        cot.setMontoCotizado(
                "COTIZADA".equals(estado) ? montoCotizado : null);

        cot.setRespuestaAdmin(respuestaAdmin);
        cot.setEstado(estado);

        return cotizacionRepository.save(cot);
    }

    // Validaciones auxiliares
    private boolean vacio(String valor) {
        return valor == null || valor.isBlank();
    }

    private void validarObligatorio(
            String valor, String campo, int maximo) {

        if (vacio(valor) || valor.trim().length() > maximo) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Campo obligatorio o inválido: " + campo);
        }
    }

    private void validarMedida(Double medida, String campo) {
        if (medida != null &&
                (!Double.isFinite(medida) || medida <= 0)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La medida de " + campo + " debe ser positiva");
        }
    }

    @Transactional
    public Cotizacion crearSolicitudConAdjuntos(
            Cotizacion datos,
            List<MultipartFile> archivos) {

        Cotizacion creada = crearSolicitudPublica(datos);

        adjuntoService.guardarAdjuntos(creada, archivos);

        return creada;
    }
}