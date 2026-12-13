import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

export default function Comprar() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { itemsCarrito = [], obtenerSubtotal, cargandoCarrito } = useCart();

  const [direccion, setDireccion] = useState(usuario?.direccion || '');
  const [comuna, setComuna] = useState(usuario?.comuna || 'Las Condes');
  const [telefono, setTelefono] = useState(usuario?.telefono || '');
  const [notas, setNotas] = useState('');
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
    }
  }, [usuario, navigate]);

  const subtotal = obtenerSubtotal();

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  const redirigirAWebpayPost = (urlWebpay, tokenWs) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = urlWebpay;

    const inputToken = document.createElement('input');
    inputToken.type = 'hidden';
    inputToken.name = 'token_ws';
    inputToken.value = tokenWs;

    form.appendChild(inputToken);
    document.body.appendChild(form);
    form.submit();
  };

  const handlePagarConWebpay = async (e) => {
    e.preventDefault();
    setError('');

    if (itemsCarrito.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }

    if (!direccion.trim() || !comuna.trim() || !telefono.trim()) {
      setError('Completa la dirección, comuna y teléfono de contacto para el despacho.');
      return;
    }

    const userId = usuario?.id || usuario?.id_usuario || usuario?.usuario_id;
    if (!userId) {
      setError('No se pudo identificar tu sesión. Vuelve a iniciar sesión.');
      return;
    }

    setProcesandoPago(true);

    try {
      // 1. Crear la Orden en Spring Boot
      const resOrden = await apiFetch('/ordenes', {
        method: 'POST',
        body: JSON.stringify({
          usuario_id: Number(userId),
          total: Number(subtotal),
          direccionEntrega: direccion.trim(),
          comunaEntrega: comuna.trim(),
          telefonoContacto: telefono.trim(),
          notas: notas.trim(),
          items: itemsCarrito.map((item) => ({
            servicio_id: Number(item.servicio_id || item.servicioId || item.id),
            cantidad: Number(item.cantidad || 1),
            precio_unitario: Number(item.precio || item.precioBase || 0),
          })),
        }),
      });

      const ordenData = await resOrden.json().catch(() => ({}));

      if (!resOrden.ok || !ordenData.id) {
        throw new Error(ordenData.mensaje || 'No se pudo generar la orden de compra.');
      }

      const ordenId = ordenData.id;

      // 2. Iniciar transacción en WebpayController (/api/webpay/iniciar)
      const resWebpay = await apiFetch('/webpay/iniciar', {
        method: 'POST',
        body: JSON.stringify({
          tipo: 'ORDEN',
          idReferencia: Number(ordenId),
        }),
      });

      const dataWebpay = await resWebpay.json().catch(() => ({}));

      if (!resWebpay.ok || !dataWebpay.url || !dataWebpay.token) {
        throw new Error(
          dataWebpay.mensaje || 'Error al iniciar la transacción con Webpay Plus.'
        );
      }

      // 3. Redirigir mediante POST con token_ws al portal de integración Transbank
      redirigirAWebpayPost(dataWebpay.url, dataWebpay.token);
    } catch (err) {
      console.error('Error en proceso de pago:', err);
      setError(err.message || 'Ocurrió un problema al conectar con Webpay Plus.');
      setProcesandoPago(false);
    }
  };

  if (!usuario) return null;

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="mb-4">
          <span className="hero-etiqueta mb-2">💳 CHECKOUT SEGURO TRANSBANK</span>
          <h1 className="titulo-seccion mb-1">FINALIZAR COMPRA - WEBPAY PLUS</h1>
          <p className="text-secondary mb-0">
            Confirma tus datos de despacho y realiza el pago electrónico de forma segura.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger mb-4" role="alert">
            {error}
          </div>
        )}

        {cargandoCarrito ? (
          <div className="hero-tarjeta text-center py-5">
            <p className="text-secondary mb-0">Cargando resumen de tu carrito...</p>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-7">
              <form onSubmit={handlePagarConWebpay} className="hero-tarjeta p-4">
                <h2 className="h4 text-uppercase mb-3">1. DATOS DE ENTREGA Y CONTACTO</h2>
                <hr className="configurador-divider" />

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="configurador-step-label mb-2">CLIENTE</label>
                    <input
                      type="text"
                      className="form-control configurador-input"
                      value={usuario.nombre || ''}
                      disabled
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="checkout-telefono" className="configurador-step-label mb-2">
                      TELÉFONO DE CONTACTO *
                    </label>
                    <input
                      id="checkout-telefono"
                      type="tel"
                      className="form-control configurador-input"
                      placeholder="+56932147684"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-8">
                    <label htmlFor="checkout-direccion" className="configurador-step-label mb-2">
                      DIRECCIÓN DE ENTREGA *
                    </label>
                    <input
                      id="checkout-direccion"
                      type="text"
                      className="form-control configurador-input"
                      placeholder="Av. Apoquindo 4500, Depto 302"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="checkout-comuna" className="configurador-step-label mb-2">
                      COMUNA *
                    </label>
                    <input
                      id="checkout-comuna"
                      type="text"
                      className="form-control configurador-input"
                      value={comuna}
                      onChange={(e) => setComuna(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="checkout-notas" className="configurador-step-label mb-2">
                    INDICACIONES ADICIONALES (OPCIONAL)
                  </label>
                  <textarea
                    id="checkout-notas"
                    rows="3"
                    className="form-control configurador-input"
                    placeholder="Horarios de recepción, acceso vehicular, piso, etc."
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                  />
                </div>

                <div className="d-flex flex-wrap gap-3">
                  <Boton type="submit" variante="orange" disabled={procesandoPago}>
                    {procesandoPago
                      ? 'Conectando con Webpay...'
                      : '💳 Pagar Ahora con Webpay Plus'}
                  </Boton>
                  <Boton to="/carrito" variante="outline">
                    ← Volver al Carrito
                  </Boton>
                </div>
              </form>
            </div>

            <div className="col-lg-5">
              <aside className="hero-tarjeta p-4">
                <h2 className="h4 text-uppercase mb-3">2. RESUMEN DE TU COMPRA</h2>
                <hr className="configurador-divider" />

                <div className="d-flex flex-column gap-2 mb-3">
                  {itemsCarrito.map((item) => (
                    <div
                      key={item.id}
                      className="d-flex justify-content-between align-items-center small"
                    >
                      <span>
                        {item.nombre} <strong>×{item.cantidad}</strong>
                      </span>
                      <span>
                        {formatearCLP(
                          Number(item.precio || item.precioBase || 0) * Number(item.cantidad || 1)
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <hr className="configurador-divider" />

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <strong>TOTAL WEBPAY</strong>
                  <span className="carrito-total-valor">{formatearCLP(subtotal)}</span>
                </div>

                <p className="small text-secondary mb-0">
                  🛡️ Serás redirigido al portal oficial de Transbank Webpay Plus para pagar con
                  tarjeta de débito, crédito o prepago.
                </p>
              </aside>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}