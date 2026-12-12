import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import ServicioCard from '../../components/cliente/molecules/ServicioCard';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const categoriaURL = searchParams.get('cat') || 'todas';
  const idURL = searchParams.get('id');

  const { agregarAlCarrito } = useCart();
  const { usuario } = useAuth();

  const [servicios, setServicios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [errorBD, setErrorBD] = useState('');
  const [mensajeToast, setMensajeToast] = useState('');

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        setCargando(true);
        setErrorBD('');

        const [resSrv, resCat] = await Promise.all([
          apiFetch('/servicios'),
          apiFetch('/categorias')
        ]);

        if (!resSrv.ok || !resCat.ok) {
          throw new Error('Error al consultar catálogo en Spring Boot.');
        }

        const dataSrv = await resSrv.json();
        const dataCat = await resCat.json();

        setServicios(Array.isArray(dataSrv) ? dataSrv.filter((s) => s.activo !== false) : []);
        setCategorias(Array.isArray(dataCat) ? dataCat : []);
      } catch (err) {
        console.error('Error cargando catálogo:', err);
        setErrorBD('No se pudo conectar con el servidor para cargar los servicios y productos.');
      } finally {
        setCargando(false);
      }
    };

    cargarCatalogo();
  }, []);

  const mostrarToast = (texto) => {
    setMensajeToast(texto);
    setTimeout(() => setMensajeToast(''), 3000);
  };

  const handleAgregarCarrito = async (servicio) => {
    if (!usuario) {
      mostrarToast('⚠️ Inicia sesión para agregar productos terminados al carrito.');
      setTimeout(() => navigate('/login'), 1800);
      return;
    }

    const res = await agregarAlCarrito(servicio);
    if (res?.requiereLogin) {
      navigate('/login');
      return;
    }

    if (res?.exito) {
      mostrarToast(`🛒 "${servicio.nombre}" agregado al carrito.`);
    } else {
      mostrarToast('❌ No se pudo agregar al carrito.');
    }
  };

  const handleIrACotizar = (servicio) => {
    navigate(`/cotizador?servicio=${encodeURIComponent(servicio.nombre)}`);
  };

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  // Vista de detalle cuando hay ?id=... en la URL
  const servicioDetalle = idURL
    ? servicios.find((s) => String(s.id) === String(idURL))
    : null;

  // Filtrado por categoría y buscador
  const serviciosFiltrados = servicios.filter((srv) => {
    const nombreCat =
      typeof srv.categoria === 'object'
        ? srv.categoria?.nombreCategoria || srv.categoria?.nombre || ''
        : srv.categoria || '';

    const coincideCategoria =
      categoriaURL === 'todas' ||
      !categoriaURL ||
      nombreCat.trim().toLowerCase().includes(categoriaURL.trim().toLowerCase());

    const coincideTexto =
      !busqueda.trim() ||
      srv.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      srv.descripcion?.toLowerCase().includes(busqueda.toLowerCase());

    return coincideCategoria && coincideTexto;
  });

  if (cargando) {
    return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container text-center py-5">
          <h2 className="titulo-seccion">Cargando Catálogo TACAR SpA...</h2>
        </div>
      </section>
    );
  }

  if (errorBD) {
    return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container py-5">
          <div className="alert alert-danger">{errorBD}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="servicios-tacar py-5">
      {mensajeToast && <div className="tacar-toast">{mensajeToast}</div>}

      <div className="tacar-container">
        {servicioDetalle ? (
          /* ==========================================
             VISTA DETALLE DE SERVICIO / PRODUCTO (?id=)
             ========================================== */
          <div>
            <div className="mb-4">
              <Boton
                variante="outline"
                onClick={() => {
                  setSearchParams({});
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ← Volver al Catálogo
              </Boton>
            </div>

            <div className="hero-tarjeta p-4">
              <div className="row g-4 align-items-center">
                <div className="col-lg-6">
                  <div className="catalogo-detalle-img">
                    <img
                      src={
                        servicioDetalle.imagen ||
                        servicioDetalle.imagenUrl ||
                        '/Porton_corte_laser.jpg'
                      }
                      alt={servicioDetalle.nombre}
                    />
                  </div>
                </div>

                <div className="col-lg-6">
                  <Etiqueta variante="solid" className="mb-3">
                    {servicioDetalle.categoria?.nombreCategoria ||
                      servicioDetalle.categoria?.nombre ||
                      'Metalurgia TACAR'}
                  </Etiqueta>

                  <h1 className="titulo-seccion mb-3">{servicioDetalle.nombre}</h1>
                  <p className="hero-descripcion mb-4">{servicioDetalle.descripcion}</p>

                  <div className="catalogo-detalle-precio mb-2">
                    {Number(servicioDetalle.precioBase || 0) > 0
                      ? formatearCLP(servicioDetalle.precioBase)
                      : 'Fabricación a Medida (Cotización Personalizada)'}
                  </div>

                  {(servicioDetalle.unidadCobro || servicioDetalle.unidad_cobro) && (
                    <p className="text-secondary small text-uppercase mb-4">
                      Modalidad:{' '}
                      <strong>
                        {servicioDetalle.unidadCobro || servicioDetalle.unidad_cobro}
                      </strong>
                    </p>
                  )}

                  <div className="d-flex flex-wrap gap-3">
                    {Number(servicioDetalle.precioBase || 0) > 0 && (
                      <Boton
                        variante="orange"
                        onClick={() => handleAgregarCarrito(servicioDetalle)}
                      >
                        🛒 Agregar al Carrito
                      </Boton>
                    )}
                    <Boton
                      variante="whatsapp"
                      onClick={() => handleIrACotizar(servicioDetalle)}
                    >
                      📐 Cotizar con Medidas
                    </Boton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==========================================
             LISTADO PRINCIPAL DEL CATÁLOGO
             ========================================== */
          <div>
            <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
              <div>
                <span className="hero-etiqueta mb-2">
                  🛠️ METALURGIA ESTRUCTURAL &amp; MOBILIARIO
                </span>
                <h1 className="titulo-seccion mb-1">CATÁLOGO DE SERVICIOS Y PRODUCTOS</h1>
                <p className="text-secondary mb-0">
                  Compra productos terminados con pago Webpay o solicita fabricación a medida.
                </p>
              </div>

              <div className="catalogo-buscador-box">
                <input
                  type="text"
                  className="form-control catalogo-input-dark"
                  placeholder="Buscar portón, escalera, mueble, reja..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            {/* Barra de filtros por Categoría desde BD */}
            <div className="catalogo-filtros-bar mb-4">
              <button
                type="button"
                className={`catalogo-filtro-pill ${
                  categoriaURL === 'todas' || !categoriaURL ? 'activo' : ''
                }`}
                onClick={() => setSearchParams({})}
              >
                Todos ({servicios.length})
              </button>

              {categorias.map((cat) => {
                const nombreCat = cat.nombreCategoria || cat.nombre;
                const estaActivo =
                  categoriaURL.trim().toLowerCase() === nombreCat.trim().toLowerCase();

                return (
                  <button
                    key={cat.idCategoria || cat.id}
                    type="button"
                    className={`catalogo-filtro-pill ${estaActivo ? 'activo' : ''}`}
                    onClick={() => setSearchParams({ cat: nombreCat })}
                  >
                    {nombreCat}
                  </button>
                );
              })}
            </div>

            {/* Grilla de Tarjetas */}
            {serviciosFiltrados.length === 0 ? (
              <div className="hero-tarjeta text-center py-5">
                <p className="text-secondary mb-3">
                  No encontramos servicios o productos con ese filtro.
                </p>
                <Boton
                  variante="orange"
                  onClick={() => {
                    setBusqueda('');
                    setSearchParams({});
                  }}
                >
                  Ver Todo el Catálogo
                </Boton>
              </div>
            ) : (
              <div className="row g-4">
                {serviciosFiltrados.map((srv) => (
                  <div className="col-lg-4 col-md-6" key={srv.id}>
                    <ServicioCard
                      servicio={srv}
                      onAgregarCarrito={handleAgregarCarrito}
                      onCotizar={handleIrACotizar}
                      onVerDetalle={() => navigate(`/catalogo/${srv.id}`)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}