package cl.duoc.tacar.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "servicios_herreria")
public class ServicioHerreria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "precio_base", nullable = false)
    private Integer precioBase;

    @Column(name = "unidad_cobro", nullable = false, length = 50)
    private String unidadCobro;

    @Column(name = "es_cotizable", nullable = false)
    private Boolean esCotizable = true;

    @Column(length = 255)
    private String imagen;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_categoria", nullable = false)
    private Categoria categoria;

    public ServicioHerreria() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public Integer getPrecioBase() { return precioBase; }
    public void setPrecioBase(Integer precioBase) { this.precioBase = precioBase; }

    public String getUnidadCobro() { return unidadCobro; }
    public void setUnidadCobro(String unidadCobro) { this.unidadCobro = unidadCobro; }

    public Boolean getEsCotizable() { return esCotizable; }
    public void setEsCotizable(Boolean esCotizable) { this.esCotizable = esCotizable; }

    public String getImagen() { return imagen; }
    public void setImagen(String imagen) { this.imagen = imagen; }

    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
}