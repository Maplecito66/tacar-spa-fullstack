import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

const OPCIONES_FABRICACION = [
  {
    id: 'Portón Corte Láser',
    titulo: 'Portón Corte Láser',
    subtitulo: 'Corredera, batiente o reja',
    icono: '⛩️'
  },
  {
    id: 'Escalera a Medida',
    titulo: 'Escalera a Medida',
    subtitulo: 'Recta, en L, caracol o baranda',
    icono: '🪜'
  },
  {
    id: 'Mueble / Estructura',
    titulo: 'Mueble / Estructura',
    subtitulo: 'Fierro y madera, terraza, etc.',
    icono: '⊞'
  }
];

export default function CotizadorRapido() {
  const [searchParams] = useSearchParams();
  const { usuario } = useAuth();

  const servicioPreseleccionado = searchParams.get('servicio') || '';

  const [tipoFabricacion, setTipoFabricacion] = useState('Portón Corte Láser');
  const [comunas, setComunas] = useState([]);
  const [comuna, setComuna] = useState(usuario?.comuna || 'Las Condes');
  const [medidas, setMedidas] = useState(servicioPreseleccionado ? `Referencia: ${servicioPreseleccionado}` : '');
  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [mensajeEstado, setMensajeEstado] = useState('');
  const [telefono, setTelefono] = useState(usuario?.telefono || '');
  const [correo, setCorreo] = useState(usuario?.email || '');
  const [enviando, setEnviando] = useState(false);
  const enviandoRef = useRef(false);
  const [error, setError] = useState('');

  // Cargar comunas desde Spring Boot (data.sql)
  useEffect(() => {
    const cargarComunas = async () => {
      try {
        const res = await apiFetch('/comunas?region=Región Metropolitana de Santiago');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setComunas(data);
            if (!usuario?.comuna) {
              const primera = data[0].nombreComuna || data[0].nombre || 'Las Condes';
              setComuna(primera);
            }
          }
        }
      } catch (err) {
        console.error('Error al cargar comunas desde Spring Boot:', err);
      }
    };

    cargarComunas();
  }, [usuario]);

  // Preseleccionar tarjeta si viene desde el Catálogo
  useEffect(() => {
    if (!servicioPreseleccionado) return;
    const texto = servicioPreseleccionado.toLowerCase();
    if (texto.includes('escalera') || texto.includes('baranda')) {
      setTipoFabricacion('Escalera a Medida');
    } else if (texto.includes('mueble') || texto.includes('escritorio') || texto.includes('mesa') || texto.includes('rack') || texto.includes('estantería') || texto.includes('cobertizo')) {
      setTipoFabricacion('Mueble / Estructura');
    } else {
      setTipoFabricacion('Portón Corte Láser');
    }
    setMedidas(`Referencia catálogo: ${servicioPreseleccionado}`);
  }, [servicioPreseleccionado]);

  const construirResumenTexto = () => {
    const clienteStr = nombre.trim() || 'Cliente Web';
    const medidasStr = medidas.trim() || 'Por definir en visita técnica';
    return (
        `Hola TACAR SpA, quiero solicitar una cotización:\n` +
        `• Proyecto: ${tipoFabricacion}\n` +
        `• Comuna: ${comuna}\n` +
        `• Medidas aprox. / Detalle: ${medidasStr}\n` +
        `• Nombre: ${clienteStr}`
    );
  };

  // Guardar la solicitud antes de abrir el medio de contacto.
  const guardarCotizacion = async () => {
    if (!nombre.trim() || !telefono.trim() || !comuna.trim()) {
      throw new Error('Completa tu nombre, teléfono y comuna.');
    }

    if (correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      throw new Error('Ingresa un correo electrónico válido.');
    }

    const idUsuario = usuario?.id || usuario?.id_usuario || usuario?.usuario_id;
    if (usuario && !idUsuario) {
      throw new Error('No se pudo identificar tu cuenta. Vuelve a iniciar sesión.');
    }

    const endpoint = idUsuario
        ? `/cotizaciones/usuario/${idUsuario}/rapida`
        : '/cotizaciones/publica';

    const res = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({
        nombreContacto: nombre.trim(),
        telefonoContacto: telefono.trim(),
        emailContacto: correo.trim() || null,
        comuna: comuna.trim(),
        tipoProyecto: tipoFabricacion,
        detalleCliente: medidas.trim() || 'Medidas por definir en visita técnica'
      })
    });

    if (!res.ok) {
      throw new Error(`No se pudo registrar la cotización (${res.status}).`);
    }

    return await res.json();
  };

  const enviarCotizacion = async (medio) => {
    if (enviandoRef.current) return;

    enviandoRef.current = true;
    setEnviando(true);
    setError('');
    setMensajeEstado('');

    try {
      const cotizacion = await guardarCotizacion();

      if (medio === 'whatsapp') {
        const resumen = `Solicitud #${cotizacion.id}\n` +
            construirResumenTexto() +
            `\n• Teléfono: ${telefono.trim()}`;

        setMensajeEstado(
            `Cotización #${cotizacion.id} registrada correctamente.`
        );

        window.location.href =
            `https://wa.me/56932147684?text=${encodeURIComponent(resumen)}`;

      } else if (cotizacion.correoProgramado) {

        setMensajeEstado(
            `Cotización #${cotizacion.id} recibida correctamente. ` +
            'La notificación por correo está en proceso.'
        );

      } else {

        setMensajeEstado(
            `Cotización #${cotizacion.id} registrada correctamente.`
        );

        setError(
            'La notificación por correo no pudo programarse, ' +
            'pero tu solicitud quedó registrada en nuestro sistema.'
        );
      }

    } catch (err) {
      setError(err.message || 'No se pudo registrar la cotización.');
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  };

  const handleEnviarWhatsApp = () => enviarCotizacion('whatsapp');
  const handleEnviarCorreo = () => enviarCotizacion('correo');

  return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container">
          <div className="configurador-wrapper mx-auto">
            {/* Cabecera del Configurador */}
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
              <div>
                <span className="hero-etiqueta mb-3">HERRAMIENTA INTERACTIVA</span>
                <h1 className="titulo-seccion mb-2">
                  CONFIGURADOR RÁPIDO DE COTIZACIÓN TACAR SPA
                </h1>
                <p className="text-secondary mb-0">
                  Selecciona las opciones de tu proyecto y envíanos el resumen directo a WhatsApp o correo corporativo.
                </p>
              </div>

              <div className="configurador-tiempo-box">
                <span className="configurador-wsp-icon">💬</span>
                <div className="text-end">
                  <small className="text-secondary d-block">Tiempo de respuesta</small>
                  <strong className="configurador-tiempo-texto">Atención en el día</strong>
                </div>
              </div>
            </div>

            <hr className="configurador-divider" />

            {mensajeEstado && (
                <div className="alert alert-success py-2 px-3 mb-4">{mensajeEstado}</div>
            )}

            {error && (
                <div className="alert alert-danger py-2 px-3 mb-4" role="alert">{error}</div>
            )}

            {/* PASO 1: ¿QUÉ NECESITAS FABRICAR? */}
            <div className="mb-4">
              <label className="configurador-step-label mb-3">
                PASO 1: ¿QUÉ NECESITAS FABRICAR?
              </label>

              <div className="row g-3">
                {OPCIONES_FABRICACION.map((opcion) => {
                  const seleccionada = tipoFabricacion === opcion.id;
                  return (
                      <div className="col-md-4" key={opcion.id}>
                        <button
                            type="button"
                            className={`configurador-opcion-card ${seleccionada ? 'activo' : ''}`}
                            onClick={() => setTipoFabricacion(opcion.id)}
                        >
                          <span className="configurador-opcion-icono">{opcion.icono}</span>
                          <div className="text-start">
                            <strong className="d-block">{opcion.titulo}</strong>
                            <small>{opcion.subtitulo}</small>
                          </div>
                        </button>
                      </div>
                  );
                })}
              </div>
            </div>

            {/* PASO 2: COMUNA, MEDIDAS Y NOMBRE */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label htmlFor="comuna-proyecto" className="configurador-step-label mb-2">
                  PASO 2: COMUNA DEL PROYECTO
                </label>
                <select
                    id="comuna-proyecto"
                    className="form-select configurador-input"
                    value={comuna}
                    onChange={(e) => setComuna(e.target.value)}
                >
                  {comunas.length > 0 ? (
                      comunas.map((c) => {
                        const nom = c.nombreComuna || c.nombre || c;
                        return (
                            <option key={c.idComuna || c.id || nom} value={nom}>
                              {nom}
                            </option>
                        );
                      })
                  ) : (
                      <option value="Las Condes">Las Condes</option>
                  )}
                </select>
              </div>

              <div className="col-md-4">
                <label htmlFor="medidas-proyecto" className="configurador-step-label mb-2">
                  MEDIDAS APROX. (OPCIONAL)
                </label>
                <input
                    id="medidas-proyecto"
                    type="text"
                    className="form-control configurador-input"
                    placeholder="Ej: 3.5 metros de ancho x 2m alto"
                    value={medidas}
                    onChange={(e) => setMedidas(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="nombre-cliente" className="configurador-step-label mb-2">
                  TU NOMBRE
                </label>
                <input
                    id="nombre-cliente"
                    type="text"
                    className="form-control configurador-input"
                    placeholder="Ej: Carlos Muñoz"
                    value={nombre}
                    maxLength={100}
                    onChange={(e) => setNombre(e.target.value)}
                />
              </div>
            </div>

            {/* Datos de contacto */}
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label htmlFor="telefono-cliente" className="configurador-step-label mb-2">
                  TELÉFONO DE CONTACTO
                </label>
                <input
                    id="telefono-cliente"
                    type="tel"
                    className="form-control configurador-input"
                    placeholder="+56912345678"
                    value={telefono}
                    maxLength={20}
                    onChange={(e) => setTelefono(e.target.value)}
                    required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="correo-cliente" className="configurador-step-label mb-2">
                  CORREO ELECTRÓNICO (OPCIONAL)
                </label>
                <input
                    id="correo-cliente"
                    type="email"
                    className="form-control configurador-input"
                    placeholder="cliente@gmail.com"
                    value={correo}
                    maxLength={150}
                    onChange={(e) => setCorreo(e.target.value)}
                />
              </div>
            </div>

            <hr className="configurador-divider" />

            {/* PIE DE ACCIONES: NOTA + BOTONES WHATSAPP Y CORREO */}
            <div className="row align-items-center g-3 pt-2">
              <div className="col-md-6">
                <p className="configurador-nota-wsp mb-0">
                  <span className="text-orange">🛡️</span> También puedes adjuntar fotos o planos
                  directamente en el chat de WhatsApp.
                </p>
              </div>

              <div className="col-md-6 d-flex flex-column align-items-md-end gap-2">
                <Boton variante="whatsapp" onClick={handleEnviarWhatsApp} disabled={enviando} className="configurador-btn-accion">
                  {enviando ? 'Registrando...' : '💬 Enviar a WhatsApp'}
                </Boton>

                <Boton variante="orange" onClick={handleEnviarCorreo} disabled={enviando} className="configurador-btn-accion">
                  {enviando ? 'Registrando...' : '✉️ Enviar por Correo Corporativo'}
                </Boton>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
