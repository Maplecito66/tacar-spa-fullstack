import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import { generarBoletaPdf } from '../../utils/generarBoletaPdf';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function RetornoWebpay() {
  const [searchParams] = useSearchParams();
  const { vaciarCarrito } = useCart();
  const { usuario } = useAuth();

  const tokenWs = searchParams.get('token_ws');
  const tbkToken = searchParams.get('TBK_TOKEN');

  const [estadoPago, setEstadoPago] = useState('PROCESANDO');
  const [detalleTx, setDetalleTx] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const yaConfirmadoRef = useRef(false);

  useEffect(() => {
    if (yaConfirmadoRef.current) return;
    yaConfirmadoRef.current = true;

    if (tbkToken && !tokenWs) {
      setEstadoPago('ANULADO');
      return;
    }

    if (!tokenWs) {
      setEstadoPago('RECHAZADO');
      setMensajeError('No se recibió el token de transacción desde Transbank.');
      return;
    }

    const confirmarTransaccion = async () => {
      try {
        const res = await apiFetch('/webpay/confirmar', {
          method: 'POST',
          body: JSON.stringify({ token_ws: tokenWs })
        });

        const data = await res.json().catch(() => ({}));

        if (
          res.ok &&
          (data.estado === 'APROBADO' ||
            data.estado === 'PAGADO' ||
            data.status === 'AUTHORIZED' ||
            data.aprobado)
        ) {
          setEstadoPago('APROBADO');
          setDetalleTx(data);
          await vaciarCarrito();
        } else {
          setEstadoPago('RECHAZADO');
          setDetalleTx(data);
          setMensajeError(data.mensaje || 'La transacción fue rechazada por el banco emisor.');
        }
      } catch (err) {
        console.error('Error confirmando Webpay:', err);
        setEstadoPago('RECHAZADO');
        setMensajeError('No se pudo verificar el estado de la transacción con el servidor.');
      }
    };

    confirmarTransaccion();
  }, [tokenWs, tbkToken, vaciarCarrito]);

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-4">
        <div className="configurador-wrapper mx-auto text-center">
          {estadoPago === 'PROCESANDO' && (
            <div className="py-4">
              <Etiqueta variante="orange" className="mb-3">
                VERIFICANDO CON TRANSBANK
              </Etiqueta>
              <h1 className="titulo-seccion mb-2">CONFIRMANDO TU PAGO...</h1>
              <p className="text-secondary mb-0">
                Por favor no cierres esta ventana mientras validamos la operación con Webpay Plus.
              </p>
            </div>
          )}

          {estadoPago === 'APROBADO' && (
            <div className="py-3">
              <Etiqueta variante="solid" className="mb-3">
                ✅ PAGO APROBADO · WEBPAY PLUS
              </Etiqueta>
              <h1 className="titulo-seccion mb-2">¡GRACIAS POR TU COMPRA EN TACAR SPA!</h1>
              <p className="text-secondary mb-4">
                Hemos recibido tu pago correctamente y enviamos el comprobante a tu correo
                electrónico.
              </p>

              {detalleTx && (
                <div className="hero-tarjeta p-4 text-start mb-4">
                  <div className="row g-2 small">
                    <div className="col-6 text-secondary">Orden de Compra:</div>
                    <div className="col-6 text-end fw-bold">
                      {detalleTx.buyOrder || detalleTx.buy_order || 'Confirmada'}
                    </div>

                    <div className="col-6 text-secondary">Monto Pagado:</div>
                    <div className="col-6 text-end fw-bold text-orange">
                      {formatearCLP(detalleTx.monto || detalleTx.amount)}
                    </div>

                    {detalleTx.codigoAutorizacion && (
                      <>
                        <div className="col-6 text-secondary">Código Autorización:</div>
                        <div className="col-6 text-end fw-bold">
                          {detalleTx.codigoAutorizacion}
                        </div>
                      </>
                    )}

                    {detalleTx.ultimosDigitosTarjeta && (
                      <>
                        <div className="col-6 text-secondary">Tarjeta:</div>
                        <div className="col-6 text-end fw-bold">
                          **** **** **** {detalleTx.ultimosDigitosTarjeta}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-center flex-wrap gap-3">
                <Boton
                  type="button"
                  variante="orange"
                  onClick={() => generarBoletaPdf(detalleTx, usuario)}
                >
                  📄 Descargar Boleta (PDF)
                </Boton>
                <Boton to="/catalogo" variante="outline">
                  Seguir Explorando Catálogo
                </Boton>
                <Boton to="/" variante="outline">
                  Volver al Inicio
                </Boton>
              </div>
            </div>
          )}

          {estadoPago === 'ANULADO' && (
            <div className="py-3">
              <Etiqueta variante="orange" className="mb-3">
                COMPRA ANULADA
              </Etiqueta>
              <h1 className="titulo-seccion mb-2">TRANSACCIÓN CANCELADA</h1>
              <p className="text-secondary mb-4">
                Anulaste el pago en Webpay Plus. No se realizó ningún cargo a tu tarjeta y tus
                productos siguen guardados en tu carrito.
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                <Boton to="/carrito" variante="orange">
                  Volver al Carrito
                </Boton>
                <Boton to="/catalogo" variante="outline">
                  Ir al Catálogo
                </Boton>
              </div>
            </div>
          )}

          {estadoPago === 'RECHAZADO' && (
            <div className="py-3">
              <Etiqueta variante="orange" className="mb-3">
                ❌ PAGO RECHAZADO
              </Etiqueta>
              <h1 className="titulo-seccion mb-2">NO SE PUDO COMPLETAR EL PAGO</h1>
              <p className="text-secondary mb-4">
                {mensajeError ||
                  'La transacción fue rechazada. Verifica el cupo de tu tarjeta o intenta nuevamente.'}
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                <Boton to="/comprar" variante="orange">
                  Reintentar Pago
                </Boton>
                <Boton to="/carrito" variante="outline">
                  Revisar Carrito
                </Boton>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}