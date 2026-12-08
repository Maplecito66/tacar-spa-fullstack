package cl.duoc.tacar.backend.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "cotizaciones")
public class Cotizacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Cuenta opcional
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = true)
    private Usuario usuario;

    // Servicio del catálogo opcional
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "servicio_id", nullable = true)
    private ServicioHerreria servicio;

    // Datos del solicitante
    @Column(name = "nombre_contacto", length = 100)
    private String nombreContacto;

    @Column(name = "telefono_contacto", length = 20)
    private String telefonoContacto;

    @Column(name = "email_contacto", length = 150)
    private String emailContacto;

    @Column(length = 100)
    private String comuna;

    // Información del proyecto
    @Column(name = "tipo_proyecto", length = 150)
    private String tipoProyecto;

    @Column(name = "ancho_metros")
    private Double anchoMetros;

    @Column(name = "alto_metros")
    private Double altoMetros;

    @Column(name = "direccion_obra", length = 200)
    private String direccionObra;

    @Column(name = "detalle_cliente", columnDefinition = "TEXT", nullable = false)
    private String detalleCliente;

    // Información ingresada por TACAR
    @Column(name = "respuesta_admin", columnDefinition = "TEXT")
    private String respuestaAdmin;

    @Column(name = "monto_cotizado")
    private Integer montoCotizado;

    @Column(nullable = false, length = 30)
    private String estado = "PENDIENTE_REVISION";

    @Column(name = "fecha_solicitud", nullable = false)
    private LocalDateTime fechaSolicitud;

    public Cotizacion() {}

    @PrePersist
    public void prePersist() {
        if (this.fechaSolicitud == null) {
            this.fechaSolicitud = LocalDateTime.now();
        }
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public ServicioHerreria getServicio() { return servicio; }
    public void setServicio(ServicioHerreria servicio) { this.servicio = servicio; }

    public String getNombreContacto() { return nombreContacto; }
    public void setNombreContacto(String nombreContacto) {
        this.nombreContacto = nombreContacto;
    }

    public String getTelefonoContacto() { return telefonoContacto; }
    public void setTelefonoContacto(String telefonoContacto) {
        this.telefonoContacto = telefonoContacto;
    }

    public String getEmailContacto() { return emailContacto; }
    public void setEmailContacto(String emailContacto) {
        this.emailContacto = emailContacto;
    }

    public String getComuna() { return comuna; }
    public void setComuna(String comuna) {
        this.comuna = comuna;
    }

    public String getTipoProyecto() { return tipoProyecto; }
    public void setTipoProyecto(String tipoProyecto) {
        this.tipoProyecto = tipoProyecto;
    }

    public Double getAnchoMetros() { return anchoMetros; }
    public void setAnchoMetros(Double anchoMetros) {
        this.anchoMetros = anchoMetros;
    }

    public Double getAltoMetros() { return altoMetros; }
    public void setAltoMetros(Double altoMetros) {
        this.altoMetros = altoMetros;
    }

    public String getDireccionObra() { return direccionObra; }
    public void setDireccionObra(String direccionObra) {
        this.direccionObra = direccionObra;
    }

    public String getDetalleCliente() { return detalleCliente; }
    public void setDetalleCliente(String detalleCliente) {
        this.detalleCliente = detalleCliente;
    }

    public String getRespuestaAdmin() { return respuestaAdmin; }
    public void setRespuestaAdmin(String respuestaAdmin) {
        this.respuestaAdmin = respuestaAdmin;
    }

    public Integer getMontoCotizado() { return montoCotizado; }
    public void setMontoCotizado(Integer montoCotizado) {
        this.montoCotizado = montoCotizado;
    }

    public String getEstado() { return estado; }
    public void setEstado(String estado) {
        this.estado = estado;
    }

    public LocalDateTime getFechaSolicitud() { return fechaSolicitud; }
    public void setFechaSolicitud(LocalDateTime fechaSolicitud) {
        this.fechaSolicitud = fechaSolicitud;
    }
}