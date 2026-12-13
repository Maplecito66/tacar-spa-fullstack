import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Boton from '../../components/cliente/atoms/Boton';

export default function Contacto() {
  const { usuario } = useAuth();

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    comuna: 'Las Condes',
    mensaje: ''
  });
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    if (usuario) {
      setFormData((prev) => ({
        ...prev,
        nombre: usuario.nombre || '',
        email: usuario.email || '',
        comuna: usuario.comuna || 'Las Condes'
      }));
    }
  }, [usuario]);

  const telefonoWsp = '56932147684';
  const correoEmpresa = 'gestiondigital.tacar@gmail.com';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEnviarPorCorreo = (e) => {
    e.preventDefault();
    const asunto = encodeURIComponent(
      `Consulta Web TACAR SpA - ${formData.nombre || 'Cliente'} (${formData.comuna})`
    );
    const cuerpo = encodeURIComponent(
      `Nombre: ${formData.nombre}\n` +
        `Correo: ${formData.email}\n` +
        `Comuna: ${formData.comuna}\n\n` +
        `Consulta:\n${formData.mensaje}`
    );

    setEnviado(true);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${correoEmpresa}&su=${asunto}&body=${cuerpo}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleEnviarPorWhatsApp = () => {
    const texto = encodeURIComponent(
      `Hola TACAR SpA, soy ${formData.nombre || 'un cliente'} de ${formData.comuna}. ` +
        `Tengo la siguiente consulta: ${formData.mensaje || 'Me gustaría información sobre sus servicios.'}`
    );
    window.open(`https://wa.me/${telefonoWsp}?text=${texto}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="text-center mb-5">
          <span className="hero-etiqueta mb-3">📞 ATENCIÓN DIRECTA EN TERRENO Y TALLER</span>
          <h1 className="titulo-seccion mb-2">CONTÁCTANOS</h1>
          <p className="text-secondary mb-0">
            Resuelve tus dudas por WhatsApp, escríbenos al correo corporativo o agenda una visita técnica.
          </p>
        </div>

        {/* 3 Tarjetas Superiores */}
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <article className="contacto-card h-100">
              <div className="inicio-contacto-icono">💬</div>
              <h2 className="h4 text-uppercase">WHATSAPP Y TELÉFONO</h2>
              <p className="text-secondary small">
                Atención rápida para presupuestos y visitas técnicas
              </p>
              <a
                href={`https://wa.me/${telefonoWsp}?text=${encodeURIComponent(
                  'Hola TACAR SpA, tengo una consulta sobre un proyecto.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inicio-telefono-link d-block mb-3"
              >
                +56 9 3214 7684
              </a>
              <Boton
                href={`https://wa.me/${telefonoWsp}?text=${encodeURIComponent(
                  'Hola TACAR SpA, tengo una duda sobre sus servicios.'
                )}`}
                variante="whatsapp"
              >
                Abrir Chat de WhatsApp
              </Boton>
            </article>
          </div>

          <div className="col-lg-4">
            <article className="contacto-card h-100">
              <div className="inicio-contacto-icono">✉️</div>
              <h2 className="h4 text-uppercase">CORREOS CORPORATIVOS</h2>
              <p className="text-secondary small">
                Atención directa para cotizaciones, planos y proveedores
              </p>
              <div className="d-flex flex-column gap-2">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${correoEmpresa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inicio-correo-link"
                >
                  {correoEmpresa}
                </a>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=contacto@estructurastacar.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inicio-correo-link"
                >
                  contacto@estructurastacar.cl
                </a>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=cotizaciones@estructurastacar.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inicio-correo-link"
                >
                  cotizaciones@estructurastacar.cl
                </a>
              </div>
            </article>
          </div>

          <div className="col-lg-4">
            <article className="contacto-card h-100">
              <div className="inicio-contacto-icono">📍</div>
              <h2 className="h4 text-uppercase">ZONAS DE ATENCIÓN Y TALLER</h2>
              <p className="text-secondary small">
                Taller central en Región Metropolitana · Instalación directa en:
              </p>
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="inicio-zona-pill">Las Condes</span>
                <span className="inicio-zona-pill">La Florida</span>
                <span className="inicio-zona-pill">Puente Alto</span>
                <span className="inicio-zona-pill">Santiago Centro</span>
              </div>
              <p className="text-secondary small mb-0">
                🏢 Casa Matriz &amp; Taller: Sector Industrial Sur, Santiago RM.
              </p>
            </article>
          </div>
        </div>

        {/* Formulario Directo con doble salida (Gmail o WhatsApp) */}
        <div className="configurador-wrapper mx-auto">
          <h2 className="h3 text-uppercase mb-2">ENVÍANOS TU CONSULTA DIRECTA</h2>
          <p className="text-secondary mb-4">
            Completa tus datos y elige si prefieres enviarlo por correo electrónico o por WhatsApp.
          </p>

          {enviado && (
            <div className="alert alert-success">
              ✅ Abriendo Gmail para enviar tu consulta a <strong>{correoEmpresa}</strong>...
            </div>
          )}

          <form onSubmit={handleEnviarPorCorreo}>
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label htmlFor="contacto-nombre" className="configurador-step-label mb-2">
                  TU NOMBRE *
                </label>
                <input
                  id="contacto-nombre"
                  type="text"
                  name="nombre"
                  className="form-control configurador-input"
                  placeholder="Ej: Roberto Díaz"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="contacto-email" className="configurador-step-label mb-2">
                  TU CORREO *
                </label>
                <input
                  id="contacto-email"
                  type="email"
                  name="email"
                  className="form-control configurador-input"
                  placeholder="correo@ejemplo.cl"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="contacto-comuna" className="configurador-step-label mb-2">
                  COMUNA
                </label>
                <input
                  id="contacto-comuna"
                  type="text"
                  name="comuna"
                  className="form-control configurador-input"
                  placeholder="Ej: La Florida"
                  value={formData.comuna}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="contacto-mensaje" className="configurador-step-label mb-2">
                DUDAS O DETALLES DE TU PROYECTO *
              </label>
              <textarea
                id="contacto-mensaje"
                name="mensaje"
                rows="4"
                className="form-control configurador-input"
                placeholder="Cuéntanos qué necesitas fabricar, medidas aproximadas o consulta sobre visitas técnicas..."
                value={formData.mensaje}
                onChange={handleChange}
                required
              />
            </div>

            <div className="d-flex flex-wrap gap-3">
              <Boton type="submit" variante="orange">
                ✉️ Enviar por Correo
              </Boton>
              <Boton type="button" variante="whatsapp" onClick={handleEnviarPorWhatsApp}>
                💬 Enviar Duda por WhatsApp
              </Boton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}