package cl.duoc.tacar.backend.service;

import cl.duoc.tacar.backend.model.PagoTransferencia;
import cl.duoc.tacar.backend.model.Cotizacion;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.scheduling.annotation.Async;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.util.HtmlUtils;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.List;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String correoEmisor;

    @Value("${app.admin.email}")
    private String correoAdmin;

    @Value("${COTIZACIONES_EMAIL_ENABLED:false}")
    private boolean notificacionesCotizacion;

    @Value("${COTIZACIONES_EMAIL_DESTINATARIO:}")
    private String correoCotizaciones;

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey = "";

    private final RestClient brevoClient = crearClienteBrevo();

    private static RestClient crearClienteBrevo() {
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder()
                        .connectTimeout(Duration.ofSeconds(10))
                        .build()
        );
        factory.setReadTimeout(Duration.ofSeconds(15));
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    private void enviarBrevo(String destinatario, String asunto,
                             String contenido, boolean html) {
        try {
            var respuesta = brevoClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", brevoApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of(
                                    "name", "TACAR SpA",
                                    "email", correoEmisor
                            ),
                            "replyTo", Map.of("email", correoEmisor),
                            "to", List.of(Map.of("email", destinatario)),
                            "subject", asunto,
                            html ? "htmlContent" : "textContent", contenido
                    ))
                    .retrieve()
                    .toBodilessEntity();

            if (!respuesta.getStatusCode().is2xxSuccessful()) {
                throw new IllegalStateException("Brevo no aceptó el correo: HTTP "
                        + respuesta.getStatusCode().value());
            }
            System.out.println("[CORREO] Brevo aceptó el envío (HTTP "
                    + respuesta.getStatusCode().value() + ")");
        } catch (RestClientResponseException e) {
            // No registrar claves, destinatarios ni el cuerpo de la respuesta.
            throw new IllegalStateException("Brevo rechazó el envío: HTTP "
                    + e.getStatusCode().value());
        }
    }

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean notificacionesActivas() {
        return notificacionesCotizacion
                && !correoCotizaciones.isBlank();
    }

    @Async("correoExecutor")
    public void enviarCotizacionAsync(Cotizacion cotizacion) {

        long inicio = System.currentTimeMillis();

        boolean enviado = enviarNuevaCotizacion(cotizacion);

        long duracion = System.currentTimeMillis() - inicio;

        System.out.println(
                "[CORREO] Cotización #" + cotizacion.getId()
                        + " | Enviado: " + enviado
                        + " | Tiempo: " + duracion + " ms"
        );
    }

    public boolean enviarComprobantesPago(PagoTransferencia pago, String emailCliente, String nombreCliente, String conceptoServicio) {
        try {
            String fechaStr = pago.getFechaConfirmacion() != null
                    ? pago.getFechaConfirmacion().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))
                    : "Recién confirmado";

            // 1. Boleta HTML para el Cliente
            String htmlCliente = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px;">
                    <h2 style="color: #1f2937; border-bottom: 2px solid #d97706; padding-bottom: 10px;">Comprobante de Pago - Servicios de Herrería</h2>
                    <p>Hola <strong>%s</strong>,</p>
                    <p>Tu pago a través de <strong>Webpay Plus</strong> ha sido aprobado exitosamente.</p>
                    <table style="width: 100%%; border-collapse: collapse; margin: 15px 0;">
                        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Orden de Compra:</strong></td><td>%s</td></tr>
                        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Servicio:</strong></td><td>%s</td></tr>
                        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Monto Pagado:</strong></td><td>$%,d CLP</td></tr>
                        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Código Autorización:</strong></td><td>%s</td></tr>
                        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Tarjeta:</strong></td><td>**** **** **** %s</td></tr>
                        <tr><td style="padding: 8px;"><strong>Fecha:</strong></td><td>%s</td></tr>
                    </table>
                    <p style="color: #555; font-size: 13px;">Nos pondremos en contacto contigo a la brevedad para coordinar los trabajos en obra.</p>
                </div>
                """.formatted(textoHtml(nombreCliente), textoHtml(pago.getBuyOrder()), textoHtml(conceptoServicio), pago.getMonto(),
                    textoHtml(pago.getCodigoAutorizacion()), textoHtml(pago.getUltimosDigitosTarjeta()), textoHtml(fechaStr));

            enviarHtml(emailCliente, "Comprobante de Pago #" + pago.getBuyOrder(), htmlCliente);

            // 2. Notificación al administrador
            String htmlAdmin = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px;">
                    <h2 style="color: #065f46;">¡Nuevo Pago Confirmado en Webpay!</h2>
                    <p>El cliente <strong>%s</strong> (%s) ha pagado la orden <strong>%s</strong>.</p>
                    <ul>
                        <li><strong>Servicio:</strong> %s</li>
                        <li><strong>Monto Abonado:</strong> $%,d CLP</li>
                        <li><strong>Código Autorización Webpay:</strong> %s</li>
                    </ul>
                </div>
                """.formatted(textoHtml(nombreCliente), textoHtml(emailCliente), textoHtml(pago.getBuyOrder()), textoHtml(conceptoServicio),
                    pago.getMonto(), textoHtml(pago.getCodigoAutorizacion()));

            enviarHtml(correoAdmin, "Nuevo Abono Webpay - Orden " + pago.getBuyOrder(), htmlAdmin);
            return true;
        } catch (Exception e) {
            System.err.println("Error enviando correos de comprobante: " + detalleError(e));
            return false;
        }
    }

    public boolean enviarNuevaCotizacion(Cotizacion cotizacion) {

        if (!notificacionesCotizacion || correoCotizaciones.isBlank()) {
            return false;
        }

        try {
            SimpleMailMessage mensaje = new SimpleMailMessage();

            mensaje.setFrom(correoEmisor);
            mensaje.setTo(correoCotizaciones);
            mensaje.setSubject("[DEMO] TACAR - Nueva cotización #" + cotizacion.getId());

            String contenido = """
                TACAR SpA
                NUEVA SOLICITUD DE COTIZACIÓN

                Solicitud de prueba #%s

                DATOS DEL CLIENTE
                Nombre: %s
                Teléfono: %s
                Correo: %s
                Comuna: %s
                Dirección: %s

                INFORMACIÓN DEL PROYECTO
                Tipo: %s
                Ancho aproximado: %s metros
                Alto aproximado: %s metros

                Descripción:
                %s

                Estado: %s

                Esta solicitud requiere revisión y presupuesto.

                NOTIFICACIÓN DE PRUEBA.
                """.formatted(
                    cotizacion.getId(),
                    datoDisponible(cotizacion.getNombreContacto()),
                    datoDisponible(cotizacion.getTelefonoContacto()),
                    datoDisponible(cotizacion.getEmailContacto()),
                    datoDisponible(cotizacion.getComuna()),
                    datoDisponible(cotizacion.getDireccionObra()),
                    datoDisponible(cotizacion.getTipoProyecto()),
                    datoDisponible(cotizacion.getAnchoMetros()),
                    datoDisponible(cotizacion.getAltoMetros()),
                    datoDisponible(cotizacion.getDetalleCliente()),
                    cotizacion.getEstado()
            );

            mensaje.setText(contenido);

            if (!brevoApiKey.isBlank()) {
                enviarBrevo(correoCotizaciones, mensaje.getSubject(), contenido, false);
            } else {
                mailSender.send(mensaje);
            }

            return true;

        } catch (Exception e) {
            System.err.println("No se pudo enviar la notificación de cotización #"
                    + cotizacion.getId() + ": " + detalleError(e));
            return false;
        }
    }

    private String datoDisponible(Object valor) {
        if (valor == null || valor.toString().isBlank()) {
            return "No informado";
        }
        return valor.toString();
    }

    private String textoHtml(Object valor) {
        return HtmlUtils.htmlEscape(datoDisponible(valor));
    }

    private String detalleError(Exception e) {
        // El mensaje creado por nosotros contiene únicamente el estado HTTP.
        if (e instanceof IllegalStateException && e.getMessage() != null
                && e.getMessage().startsWith("Brevo ")) {
            return e.getMessage();
        }
        Throwable causa = e.getCause();
        return e.getClass().getSimpleName()
                + (causa == null ? "" : " (" + causa.getClass().getSimpleName() + ")");
    }

    private void enviarHtml(String destinatario, String asunto, String contenidoHtml) throws Exception {
        if (!brevoApiKey.isBlank()) {
            enviarBrevo(destinatario, asunto, contenidoHtml, true);
            return;
        }

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(correoEmisor);
        helper.setTo(destinatario);
        helper.setSubject(asunto);
        helper.setText(contenidoHtml, true);
        mailSender.send(message);
    }
}
