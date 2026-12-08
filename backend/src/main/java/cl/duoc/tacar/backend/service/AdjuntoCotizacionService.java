package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.AdjuntoCotizacion;
import cl.duoc.tacar.backend.model.Cotizacion;
import cl.duoc.tacar.backend.repository.AdjuntoCotizacionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

@Service
public class AdjuntoCotizacionService {

    private final AdjuntoCotizacionRepository repository;

    private static final int MAX_ARCHIVOS = 5;
    private static final long MAX_BYTES = 5L * 1024 * 1024;

    @Value("${app.upload.directory}")
    private String directorio;

    public AdjuntoCotizacionService(
            AdjuntoCotizacionRepository repository) {
        this.repository = repository;
    }
    @Transactional(readOnly = true)
    public List<AdjuntoVista> listarAdjuntos(Integer cotizacionId) {

        return repository.findByCotizacionId(cotizacionId)
                .stream()
                .map(a -> new AdjuntoVista(
                        a.getId(),
                        a.getNombreOriginal(),
                        a.getTipoContenido(),
                        a.getTamanoBytes()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ArchivoDescarga descargar(
            Integer cotizacionId,
            Integer adjuntoId) {

        AdjuntoCotizacion adjunto = repository.findById(adjuntoId)
                .filter(a -> cotizacionId.equals(
                        a.getCotizacion().getId()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Adjunto no encontrado"));

        Path carpeta = Path.of(directorio)
                .toAbsolutePath().normalize();

        Path archivo = carpeta.resolve(adjunto.getRutaArchivo())
                .normalize();

        if (!carpeta.equals(archivo.getParent()) ||
                !Files.isRegularFile(
                        archivo, java.nio.file.LinkOption.NOFOLLOW_LINKS)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Archivo no disponible");
        }

        try {
            if (Files.size(archivo) > MAX_BYTES) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Tamaño de archivo inesperado");
            }

            return new ArchivoDescarga(
                    adjunto.getNombreOriginal(),
                    adjunto.getTipoContenido(),
                    Files.readAllBytes(archivo));

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "No se pudo leer el archivo");
        }
    }

    public record AdjuntoVista(
            Integer id,
            String nombre,
            String tipoContenido,
            Long tamanoBytes) {}

    public record ArchivoDescarga(
            String nombre,
            String tipoContenido,
            byte[] contenido) {}

    @Transactional
    public void guardarAdjuntos(
            Cotizacion cotizacion,
            List<MultipartFile> archivos) {

        if (archivos == null || archivos.isEmpty()) {
            return;
        }

        if (archivos.size() > MAX_ARCHIVOS ||
                repository.countByCotizacionId(cotizacion.getId())
                        + archivos.size() > MAX_ARCHIVOS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Se permiten hasta 5 imágenes");
        }

        List<ImagenValidada> imagenes = new ArrayList<>();

        // Validar todas antes de guardar
        for (MultipartFile archivo : archivos) {
            imagenes.add(validarImagen(archivo));
        }

        List<Path> archivosCreados = new ArrayList<>();

        // Eliminar archivos si falla la transacción
        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCompletion(int status) {
                        if (status == STATUS_ROLLED_BACK) {
                            for (Path ruta : archivosCreados) {
                                try {
                                    Files.deleteIfExists(ruta);
                                } catch (IOException e) {
                                    System.err.println(
                                            "No se pudo limpiar un adjunto");
                                }
                            }
                        }
                    }
                });

        try {
            Path carpeta = Path.of(directorio)
                    .toAbsolutePath().normalize();

            Files.createDirectories(carpeta);

            for (ImagenValidada imagen : imagenes) {

                String nombreInterno = UUID.randomUUID()
                        + imagen.extension();

                Path destino = carpeta.resolve(nombreInterno);

                Files.createFile(destino);
                archivosCreados.add(destino);
                Files.write(destino, imagen.contenido());

                AdjuntoCotizacion adjunto =
                        new AdjuntoCotizacion();

                adjunto.setCotizacion(cotizacion);
                adjunto.setNombreOriginal(imagen.nombre());
                adjunto.setRutaArchivo(nombreInterno);
                adjunto.setTipoContenido(imagen.tipo());
                adjunto.setTamanoBytes(
                        (long) imagen.contenido().length);

                repository.save(adjunto);
            }

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "No se pudieron almacenar las imágenes");
        }
    }

    private ImagenValidada validarImagen(MultipartFile archivo) {

        if (archivo == null || archivo.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El archivo está vacío");
        }

        if (archivo.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.CONTENT_TOO_LARGE,
                    "Cada imagen puede pesar hasta 5 MB");
        }

        try {
            byte[] contenido = archivo.getBytes();

            try (ImageInputStream entrada =
                         ImageIO.createImageInputStream(
                                 new ByteArrayInputStream(contenido))) {

                Iterator<ImageReader> lectores =
                        ImageIO.getImageReaders(entrada);

                if (!lectores.hasNext()) {
                    throw imagenInvalida();
                }

                ImageReader lector = lectores.next();

                try {
                    lector.setInput(entrada);

                    String formato = lector.getFormatName()
                            .toLowerCase(Locale.ROOT);

                    String extension;
                    String tipo;

                    if ("jpeg".equals(formato) ||
                            "jpg".equals(formato)) {
                        extension = ".jpg";
                        tipo = "image/jpeg";

                    } else if ("png".equals(formato)) {
                        extension = ".png";
                        tipo = "image/png";

                    } else {
                        throw imagenInvalida();
                    }

                    long pixeles = (long) lector.getWidth(0)
                            * lector.getHeight(0);

                    if (pixeles > 20_000_000L) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "La resolución de la imagen es demasiado alta");
                    }

                    // Comprobar que la imagen puede decodificarse
                    lector.read(0);

                    String nombre = archivo.getOriginalFilename();

                    if (nombre == null || nombre.isBlank()) {
                        nombre = "imagen" + extension;
                    }

                    nombre = nombre.replace('\\', '/');
                    nombre = nombre.substring(
                            nombre.lastIndexOf('/') + 1);

                    nombre = nombre.replaceAll(
                            "[\\p{Cntrl}]", "_");

                    if (nombre.length() > 255) {
                        nombre = nombre.substring(0, 255);
                    }

                    return new ImagenValidada(
                            nombre, extension, tipo, contenido);

                } finally {
                    lector.dispose();
                }
            }

        } catch (IOException e) {
            throw imagenInvalida();
        }
    }

    private ResponseStatusException imagenInvalida() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Solo se permiten imágenes JPG y PNG válidas");
    }

    private record ImagenValidada(
            String nombre,
            String extension,
            String tipo,
            byte[] contenido) {}
}