
package cl.duoc.tacar.backend.service;
import cl.duoc.tacar.backend.model.*;
import cl.duoc.tacar.backend.repository.*;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;

@Service
@Transactional
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final ReporteRepository reporteRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            ReporteRepository reporteRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.reporteRepository = reporteRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> obtenerTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> obtenerPorId(Integer id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> obtenerPorEmail(String email) {
        return usuarioRepository.findByEmail(email);
    }

    public Optional<Usuario> login(String email, String password) {

        if (email == null || password == null ||
                password.getBytes(StandardCharsets.UTF_8).length > 72) {
            return Optional.empty();
        }

        return usuarioRepository
                .findByEmailIgnoreCase(email.trim())
                .filter(usuario -> passwordEncoder.matches(
                        password,
                        usuario.getPassword()));
    }

    public Usuario guardar(Usuario usuario) {
        boolean esNuevo = usuario.getId() == null;

        Boolean rolAnterior = null;

        if (!esNuevo) {
            Optional<Usuario> anterior =
                    usuarioRepository.findById(usuario.getId());

            if (anterior.isPresent()) {
                rolAnterior = anterior.get().getEsadmin();
                usuario.setGoogleSub(anterior.get().getGoogleSub());
            }
        }

        if (usuario.getPassword() == null ||
                usuario.getPassword().isBlank()) {

            if (esNuevo) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Debe ingresar una contraseña");
            }

            Usuario anterior = usuarioRepository
                    .findById(usuario.getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Usuario no encontrado"));

            usuario.setPassword(anterior.getPassword());

        } else {

            if (usuario.getPassword().length() < 8 ||
                    usuario.getPassword()
                            .getBytes(StandardCharsets.UTF_8).length > 72) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Contraseña inválida: mínimo 8 caracteres y máximo 72 bytes");
            }

            usuario.setPassword(
                    passwordEncoder.encode(usuario.getPassword()));
        }

        Usuario guardado = usuarioRepository.save(usuario);

        Reporte reporte = new Reporte();
        reporte.setTipoReporte("Usuario");
        reporte.setFecha(LocalDateTime.now());

        if (esNuevo) {
            reporte.setEspecialidad("Nuevo");
            reporte.setDescripcion(
                "Se registró el usuario " +
                guardado.getNombre() +
                " (ID: " + guardado.getId() + ")"
            );
        } else {
            reporte.setEspecialidad("Editar");

            boolean cambioRol = rolAnterior != null
                && !rolAnterior.equals(guardado.getEsadmin());

            if (cambioRol) {
                String rolNuevo =
                    Boolean.TRUE.equals(guardado.getEsadmin())
                    ? "Administrador"
                    : "Cliente";

                reporte.setDescripcion(
                    "Se cambió el rol del usuario " +
                    guardado.getNombre() +
                    " a " + rolNuevo
                );
            } else {
                reporte.setDescripcion(
                    "Se actualizaron los datos del usuario " +
                    guardado.getNombre() +
                    " (ID: " + guardado.getId() + ")"
                );
            }
        }

        reporteRepository.save(reporte);

        return guardado;
    }

    public Usuario loginGoogle(
            String googleSub,
            String email,
            String nombre) {

        Optional<Usuario> existente =
                usuarioRepository.findByGoogleSub(googleSub);

        if (existente.isPresent()) {
            return existente.get();
        }

        if (usuarioRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este correo ya tiene una cuenta. Ingresa con tu contraseña."
            );
        }

        Usuario nuevo = new Usuario();

        nuevo.setNombre(nombre);
        nuevo.setEmail(email);
        nuevo.setGoogleSub(googleSub);
        nuevo.setPassword(UUID.randomUUID().toString());
        nuevo.setEsadmin(false);

        return guardar(nuevo);
    }

    public void eliminar(Integer id) {
        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() ->
                new IllegalArgumentException("Usuario no encontrado")
            );

        String nombre = usuario.getNombre();

        usuarioRepository.delete(usuario);
        usuarioRepository.flush();

        Reporte reporte = new Reporte();
        reporte.setTipoReporte("Usuario");
        reporte.setEspecialidad("Eliminar");
        reporte.setDescripcion(
            "Se eliminó el usuario " + nombre + " (ID: " + id + ")"
        );
        reporte.setFecha(LocalDateTime.now());

        reporteRepository.save(reporte);
    }
}
