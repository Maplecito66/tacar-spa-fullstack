import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../service/api';
import { useCart } from '../../context/CartContext';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarAlCarrito } = useCart();

  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [agregadoOk, setAgregadoOk] = useState(false);

  useEffect(() => {
    const cargarServicio = async () => {
      try {
        setCargando(true);
        const res = await apiFetch(`/servicios/${id}`);
        if (res.ok) {
          const data = await res.json();
          setServicio(data);
        } else {
          // Respaldo si el endpoint individual devuelve 404
          const resLista = await apiFetch('/servicios');
          if (resLista.ok) {
            const lista = await resLista.json();
            const encontrado = lista.find((s) => String(s.id) === String(id));
            setServicio(encontrado || null);
          }
        }
      } catch (err) {
        console.error('Error al cargar detalle del servicio:', err);
      } finally {
        setCargando(false);
      }
    };

    cargarServicio();
  }, [id]);

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  const handleAgregar = async () => {
    if (!servicio) return;
    await agregarAlCarrito(servicio, cantidad);
    setAgregadoOk(true);
    setTimeout(() => setAgregadoOk(false), 2500);
  };

  if (cargando) {
    return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container py-5 text-center">
          <p className="text-secondary">Cargando ficha técnica del servicio...</p>
        </div>
      </section>
    );
  }

  if (!servicio) {
    return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container py-5 text-center">
          <h1 className="titulo-seccion mb-3">SERVICIO NO ENCONTRADO</h1>
          <p className="text-secondary mb-4">
            El producto o servicio solicitado no está disponible en el catálogo actual.
          </p>
          <Boton to="/catalogo" variante="orange">
            ← Volver al Catálogo
          </Boton>
        </div>
      </section>
    );
  }

  const precioBase = Number(servicio.precioBase ?? servicio.precio_base ?? 0);
  const esCotizable = Boolean(servicio.esCotizable ?? servicio.es_cotizable);
  const unidadCobro = servicio.unidadCobro || servicio.unidad_cobro || 'Unidad';
  const nombreCategoria =
    servicio.categoria?.nombreCategoria ||
    servicio.categoria?.nombre_categoria ||
    'Herrería y Metalurgia';

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="mb-4">
          <Boton to="/catalogo" variante="outline">
            ← Volver al Catálogo
          </Boton>
        </div>

        {agregadoOk && (
          <div className="alert alert-success mb-4">
            ✅ <strong>{servicio.nombre}</strong> ({cantidad} unid.) agregado a tu carrito.
          </div>
        )}

        <div className="hero-tarjeta p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <div className="detalle-servicio-img-box">
                <img
                  src={servicio.imagen || '/Porton_corte_laser.jpg'}
                  alt={servicio.nombre}
                  className="detalle-servicio-img"
                />
              </div>
            </div>

            <div className="col-lg-6">
              <Etiqueta variante="orange" className="mb-3">
                {nombreCategoria}
              </Etiqueta>

              <h1 className="titulo-seccion mb-3">{servicio.nombre}</h1>

              <div className="d-flex align-items-baseline flex-wrap gap-3 mb-3">
                <span className="carrito-total-valor">
                  {precioBase > 0 ? formatearCLP(precioBase) : 'A Cotizar'}
                </span>
                <span className="text-secondary small text-uppercase">
                  Modalidad: <strong>{unidadCobro}</strong>
                </span>
              </div>

              <hr className="configurador-divider" />

              <h2 className="h6 text-uppercase text-secondary mb-2">
                Especificaciones y Descripción Técnica
              </h2>
              <p className="text-light mb-4">{servicio.descripcion}</p>

              <div className="row g-2 mb-4 small">
                <div className="col-sm-6">
                  <div className="p-3 rounded bg-dark border border-secondary">
                    <span className="text-secondary d-block">Materialidad</span>
                    <strong>Acero Estructural + Pintura Electrostática</strong>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 rounded bg-dark border border-secondary">
                    <span className="text-secondary d-block">Fabricación</span>
                    <strong>{esCotizable ? 'A medida según plano / obra' : 'Stock listo para despacho'}</strong>
                  </div>
                </div>
              </div>

              {!esCotizable && precioBase > 0 ? (
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <div className="carrito-qty-controls">
                    <button
                      type="button"
                      onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
                    >
                      −
                    </button>
                    <span>{cantidad}</span>
                    <button type="button" onClick={() => setCantidad((prev) => prev + 1)}>
                      +
                    </button>
                  </div>

                  <Boton variante="orange" onClick={handleAgregar}>
                    🛒 Agregar al Carrito
                  </Boton>

                  <Boton to="/carrito" variante="outline">
                    Ir al Carrito
                  </Boton>
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-3">
                  <Boton
                    variante="orange"
                    onClick={() =>
                      navigate(`/cotizador?servicioId=${servicio.id}&nombre=${encodeURIComponent(servicio.nombre)}`)
                    }
                  >
                    📐 Cotizar Este Proyecto a Medida
                  </Boton>

                  {precioBase > 0 && (
                    <Boton variante="outline" onClick={handleAgregar}>
                      🛒 Reservar Valor Base ({formatearCLP(precioBase)})
                    </Boton>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}