import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Boton from '../../components/cliente/atoms/Boton';

export default function Carrito() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const {
    carrito,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    obtenerSubtotal,
    obtenerTotalItems
  } = useCart();

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  const subtotal = obtenerSubtotal();
  const totalItems = obtenerTotalItems();

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
          <div>
            <span className="hero-etiqueta mb-2">🛒 RESUMEN DE COMPRA DIRECTA</span>
            <h1 className="titulo-seccion mb-1">TU CARRITO TACAR SPA</h1>
            <p className="text-secondary mb-0">
              Revisa tus productos terminados antes de continuar al pago seguro con Webpay Plus.
            </p>
          </div>

          {carrito.length > 0 && (
            <Boton variante="outline" onClick={vaciarCarrito}>
              🗑️ Vaciar Carrito
            </Boton>
          )}
        </div>

        {!usuario ? (
          <div className="hero-tarjeta text-center py-5">
            <h2 className="h4 mb-2">Inicia sesión para gestionar tu carrito</h2>
            <p className="text-secondary mb-4">
              Tus productos quedan asociados a tu cuenta para respaldar tu orden y despacho.
            </p>
            <Boton to="/login" variante="orange">
              Ingresar a mi Cuenta
            </Boton>
          </div>
        ) : carrito.length === 0 ? (
          <div className="hero-tarjeta text-center py-5">
            <h2 className="h4 mb-2">Tu carrito está vacío</h2>
            <p className="text-secondary mb-4">
              Explora nuestros muebles industriales, puertas y productos con precio directo en el catálogo.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <Boton to="/catalogo" variante="orange">
                Ir al Catálogo
              </Boton>
              <Boton to="/cotizador" variante="outline">
                Cotizar Proyecto a Medida
              </Boton>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {/* Listado de ítems */}
            <div className="col-lg-8">
              <div className="d-flex flex-column gap-3">
                {carrito.map((item) => {
                  const idProd = item.servicioId || item.id;
                  const precioUnit = Number(item.precioBase || item.precio || 0);
                  const cantidad = Number(item.cantidad || 1);

                  return (
                    <article key={idProd} className="hero-tarjeta p-3">
                      <div className="row align-items-center g-3">
                        <div className="col-sm-3">
                          <div className="carrito-item-img">
                            <img
                              src={
                                item.imagenUrl ||
                                item.imagen ||
                                'https://via.placeholder.com/300x220?text=TACAR+SpA'
                              }
                              alt={item.nombre}
                            />
                          </div>
                        </div>

                        <div className="col-sm-5">
                          <h3 className="h5 mb-1">{item.nombre}</h3>
                          <p className="text-secondary small mb-2">
                            Precio unitario: {formatearCLP(precioUnit)}
                          </p>
                          <button
                            type="button"
                            className="carrito-btn-eliminar"
                            onClick={() => eliminarDelCarrito(idProd)}
                          >
                            ✕ Quitar producto
                          </button>
                        </div>

                        <div className="col-sm-4 text-sm-end">
                          <div className="carrito-qty-controls mb-2">
                            <button
                              type="button"
                              onClick={() => actualizarCantidad(idProd, cantidad - 1)}
                              aria-label="Disminuir cantidad"
                            >
                              −
                            </button>
                            <span>{cantidad}</span>
                            <button
                              type="button"
                              onClick={() => actualizarCantidad(idProd, cantidad + 1)}
                              aria-label="Aumentar cantidad"
                            >
                              +
                            </button>
                          </div>
                          <div className="carrito-item-subtotal">
                            {formatearCLP(precioUnit * cantidad)}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Resumen y paso a Checkout */}
            <div className="col-lg-4">
              <aside className="hero-tarjeta p-4">
                <h2 className="h4 text-uppercase mb-3">RESUMEN DEL PEDIDO</h2>
                <hr className="configurador-divider" />

                <div className="d-flex justify-content-between mb-2 text-secondary">
                  <span>Productos ({totalItems})</span>
                  <span>{formatearCLP(subtotal)}</span>
                </div>

                <div className="d-flex justify-content-between mb-3 text-secondary">
                  <span>Despacho / Coordinación</span>
                  <span className="text-success">A coordinar RM</span>
                </div>

                <hr className="configurador-divider" />

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <strong>TOTAL A PAGAR</strong>
                  <span className="carrito-total-valor">{formatearCLP(subtotal)}</span>
                </div>

                <div className="d-grid gap-2">
                  <Boton variante="orange" onClick={() => navigate('/comprar')}>
                    💳 Continuar al Pago Webpay
                  </Boton>
                  <Boton to="/catalogo" variante="outline">
                    ← Seguir Comprando
                  </Boton>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}