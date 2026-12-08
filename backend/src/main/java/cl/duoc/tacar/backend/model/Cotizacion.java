package cl.duoc.tacar.backend.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "cotizaciones")
public class Cotizacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "servicio_id", nullable = false)
    private ServicioHerreria servicio;

    @Column(name = "ancho_metros")
    private Double anchoMetros;

    @Column(name = "alto_metros")
    private Double altoMetros;

    @Column(name = "direccion_obra", nullable = false, length = 200)
    private String direccionObra;

    @Column(name = "detalle_cliente", columnDefinition = "TEXT", nullable = false)
    private String detalleCliente;

    @Column(name = "respuesta_admin", columnDefinition = "TEXT")
    private String respuestaAdmin;

    @Column(name = "monto_cotizado")
    private Integer montoCotizado;

    @Column(nullable = false, length = 30)
    private String estado = "PENDIENTE_REVISION";

    @Column(name = "fecha_solicitud")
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

    public Double getAnchoMetros() { return anchoMetros; }
    public void setAnchoMetros(Double anchoMetros) { this.anchoMetros = anchoMetros; }

    public Double getAltoMetros() { return altoMetros; }
    public void setAltoMetros(Double altoMetros) { this.altoMetros = altoMetros; }

    public String getDireccionObra() { return direccionObra; }
    public void setDireccionObra(String direccionObra) { this.direccionObra = direccionObra; }

    public String getDetalleCliente() { return detalleCliente; }
    public void setDetalleCliente(String detalleCliente) { this.detalleCliente = detalleCliente; }

    public String getRespuestaAdmin() { return respuestaAdmin; }
    public void setRespuestaAdmin(String respuestaAdmin) { this.respuestaAdmin = respuestaAdmin; }

    public Integer getMontoCotizado() { return montoCotizado; }
    public void setMontoCotizado(Integer montoCotizado) { this.montoCotizado = montoCotizado; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public LocalDateTime getFechaSolicitud() { return fechaSolicitud; }
    public void setFechaSolicitud(LocalDateTime fechaSolicitud) { this.fechaSolicitud = fechaSolicitud; }
}