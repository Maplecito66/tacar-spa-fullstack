import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

export default function Comprar() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { carrito, obtenerSubtotal } = useCart();

  const [direccionEntrega, setDireccionEntrega] = useState('');
  const [comunaEntrega, setComunaEntrega] = useState('Las Condes');
  const [telefonoContacto, setTelefonoContacto] = useState('');
  const [notas, setNotas] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [errorPago, setErrorPago] = useState('');

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
      return;
    }
    setDireccionEntrega(usuario.direccion || '');
    setComunaEntrega(usuario.comuna || 'Las Condes');
    setTelefonoContacto(usuario.telefono || '');
  }, [usuario, navigate]);

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  const subtotal = obtenerSubtotal();

  const handlePagarConWebpay = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) {
      setErrorPago('Tu carrito está vacío.');
      return;
    }

    try {
      setProcesando(true);
      setErrorPago('');

      const idUsuario = usuario?.id || usuario?.id_usuario || usuario?.usuario_id;
      const direccionCompleta = `${direccionEntrega.trim()}, ${comunaEntrega.trim()}${
        notas.trim() ? ` (${notas.trim()})` : ''
      }`;

      // 1. Registrar la Orden en Spring Boot (/api/ordenes)
      const resOrden = await apiFetch('/ordenes', {
        method: 'POST',
        body: JSON.stringify({
          usuarioId: Number(idUsuario),
          direccionEntrega: direccionCompleta,
          total: subtotal,
          detalles: carrito.map((item) => ({
            servicioId: Number(item.servicioId || item.id),
            cantidad: Number(item.cantidad || 1),
            precioUnitario: Number(item.precioBase || item.precio || 0)
          }))
        })
      });

      if (!resOrden.ok) {
        const errData = await resOrden.json().catch(() => ({}));
        throw new Error(errData.mensaje || 'No se pudo generar la orden de compra.');
      }

      const ordenCreada = await resOrden.json();
      const ordenId = ordenCreada.id || ordenCreada.ordenId;

      // 2. Iniciar transacción en Transbank Webpay Plus (/api/webpay/iniciar)
      const resWebpay = await apiFetch('/webpay/iniciar', {
        method: 'POST',
        body: JSON.stringify({
          ordenId: Number(ordenId),
          monto: Math.round(subtotal)
        })
      });

      if (!resWebpay.ok) {
        const errWp = await resWebpay.json().catch(() => ({}));
        throw new Error(errWp.mensaje || 'Error al conectar con la pasarela Webpay Plus.');
      }

      const dataWebpay = await resWebpay.json();

      // 3. Redirección oficial POST hacia el formulario Webpay de Transbank
      if (dataWebpay.url && dataWebpay.token) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = dataWebpay.url;

        const inputToken = document.createElement('input');
        inputToken.type = 'hidden';
        inputToken.name = 'token_ws';
        inputToken.value = dataWebpay.token;

        form.appendChild(inputToken);
        document.body.appendChild(form);
        form.submit();
      } else {
        throw new Error('Transbank no devolvió URL o token de transacción.');
      }
    } catch (err) {
      console.error('Error en proceso de pago:', err);
      setErrorPago(err.message || 'Ocurrió un error al iniciar el pago.');
      setProcesando(false);
    }
  };

  if (!usuario) return null;

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="mb-4">
          <span className="hero-etiqueta mb-2">🔒 CHECKOUT SEGURO TRANSBANK</span>
          <h1 className="titulo-seccion mb-1">FINALIZAR COMPRA</h1>
          <p className="text-secondary mb-0">
            Confirma tus datos de entrega antes de ser redirigido a Webpay Plus.
          </p>
        </div>

        {errorPago && <div className="alert alert-danger mb-4">{errorPago}</div>}

        <div className="row g-4">
          {/* Formulario Datos de Despacho */}
          <div className="col-lg-7">
            <form onSubmit={handlePagarConWebpay} className="hero-tarjeta p-4">
              <h2 className="h4 text-uppercase mb-3">1. DATOS DE ENTREGA Y CONTACTO</h2>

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
                  <label className="configurador-step-label mb-2">TELÉFONO DE CONTACTO *</label>
                  <input
                    type="tel"
                    className="form-control configurador-input"
                    placeholder="+56 9 1234 5678"
                    value={telefonoContacto}
                    onChange={(e) => setTelefonoContacto(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-8">
                  <label className="configurador-step-label mb-2">DIRECCIÓN DE ENTREGA *</label>
                  <input
                    type="text"
                    className="form-control configurador-input"
                    placeholder="Calle, número, depto o referencia"
                    value={direccionEntrega}
                    onChange={(e) => setDireccionEntrega(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="configurador-step-label mb-2">COMUNA *</label>
                  <input
                    type="text"
                    className="form-control configurador-input"
                    value={comunaEntrega}
                    onChange={(e) => setComunaEntrega(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="configurador-step-label mb-2">
                  INDICACIONES ADICIONALES (OPCIONAL)
                </label>
                <textarea
                  rows="3"
                  className="form-control configurador-input"
                  placeholder="Horario preferente de recepción, acceso vehículo, etc."
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                />
              </div>

              <div className="d-flex flex-wrap gap-3">
                <Boton type="submit" variante="orange" disabled={procesando || carrito.length === 0}>
                  {procesando ? 'Conectando con Webpay...' : '💳 Pagar Ahora con Webpay Plus'}
                </Boton>
                <Boton to="/carrito" variante="outline">
                  ← Volver al Carrito
                </Boton>
              </div>
            </form>
          </div>

          {/* Resumen de Productos */}
          <div className="col-lg-5">
            <aside className="hero-tarjeta p-4">
              <h2 className="h4 text-uppercase mb-3">2. RESUMEN DE TU COMPRA</h2>
              <hr className="configurador-divider" />

              <div className="d-flex flex-column gap-2 mb-3">
                {carrito.map((item) => {
                  const idProd = item.servicioId || item.id;
                  const precio = Number(item.precioBase || item.precio || 0);
                  const cant = Number(item.cantidad || 1);
                  return (
                    <div
                      key={idProd}
                      className="d-flex justify-content-between align-items-center small"
                    >
                      <span>
                        {item.nombre} <strong>×{cant}</strong>
                      </span>
                      <span>{formatearCLP(precio * cant)}</span>
                    </div>
                  );
                })}
              </div>

              <hr className="configurador-divider" />

              <div className="d-flex justify-content-between align-items-center mb-3">
                <strong>TOTAL WEBPAY</strong>
                <span className="carrito-total-valor">{formatearCLP(subtotal)}</span>
              </div>

              <p className="text-secondary small mb-0">
                🛡️ Serás redirigido al portal oficial de Transbank Webpay Plus para pagar con
                tarjeta de débito, crédito o prepago.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}