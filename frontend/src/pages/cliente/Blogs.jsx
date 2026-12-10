import React, { useState } from 'react';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

const ARTICULOS_BLOG = [
  {
    id: 1,
    etiqueta: 'NUEVO SERVICIO · AUTOMATIZACIÓN',
    fecha: 'Diciembre 2026 · Taller TACAR SpA',
    titulo: 'Lanzamiento: Línea de Portones Pre-Armados Listos para Automatización Eléctrica',
    resumen:
      'Presentamos nuestra nueva línea de portones corredera y batientes pre-armados en taller con perfil tubular reforzado, cremallera integrada y preparación eléctrica directa.',
    imagen: '/img/porton-horizontal.jpg',
    fallbackImg:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
    contenido:
      'En TACAR SpA incorporamos oficialmente nuestra nueva línea de portones metálicos pre-armados diseñados para reducir en más de un 50% los tiempos de instalación en obra. Cada unidad sale de nuestro taller completamente escuadrada, con bastidor en perfil estructural de alto espesor, tratamiento anticorrosivo industrial y soportes soldados de fábrica para motores de corredera o brazos hidráulicos. Además, el cliente puede elegir entre paneles horizontales ventilados o planchas caladas en corte láser CNC según el nivel de privacidad que requiera su fachada. Este servicio incluye rectificación técnica previa en terreno, despacho directo a domicilio y asesoría completa para dejar el sistema eléctrico funcionando desde el primer día con total seguridad y suavidad de desplazamiento.'
  },
  {
    id: 2,
    etiqueta: 'INGENIERÍA EN TALLER · ESTRUCTURAS',
    fecha: 'Diciembre 2026 · Proyectos Industriales',
    titulo: 'Fabricación de Bastidores y Racks Estructurales Pesados para Bodegas y Faenas',
    resumen:
      'Ampliamos nuestra capacidad de producción con estructuras modulares en acero carbono de alta carga, diseñadas bajo plano y soldadas bajo estándar industrial.',
    imagen: '/img/estructura-rack.jpg',
    fallbackImg:
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80',
    contenido:
      'Gracias a la ampliación de nuestra área de armado pesado con puente grúa en taller, TACAR SpA anuncia su nuevo servicio especializado en fabricación de bastidores, soportes de maquinaria y racks estructurales de alta resistencia. Utilizamos perfiles tubulares cuadrados y rectangulares de pared gruesa, placas base perforadas para anclaje químico en losa y cordones de soldadura MIG inspeccionados punto por punto para soportar cargas exigentes sin deformación. Trabajamos tanto por unidad a medida como en series para empresas de logística, talleres mecánicos y plantas productivas de la Región Metropolitana. Entregamos cada estructura dimensionada según plano técnico, con terminación en esmalte sintético o pintura electrostática de alta durabilidad.'
  },
  {
    id: 3,
    etiqueta: 'DISEÑO PERSONALIZADO · CORTE LÁSER',
    fecha: 'Diciembre 2026 · Catálogo Arquitectónico',
    titulo: 'Nuevos Prediseños Modulares para Cierres Perimetrales y Puertas Peatonales',
    resumen:
      'Conoce nuestra colección actualizada de paneles en acero galvanizado y negro mate que combinan seguridad perimetral con ventilación y estética contemporánea.',
    imagen: '/img/porton-taller.jpg',
    fallbackImg:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    contenido:
      'Renovamos nuestro catálogo de soluciones perimetrales incorporando módulos combinables de celosías metálicas horizontales y paneles decorativos en corte láser CNC. Esta nueva propuesta permite integrar en una misma línea arquitectónica el portón vehicular, la puerta peatonal con cerradura de seguridad y los paños fijos sobre murete, logrando una fachada uniforme, moderna y altamente resistente a la intemperie. Cada panel se fabrica a la medida exacta del vano del cliente, incorporando puntas de seguridad superiores opcionales y bisagras reforzadas de alto tráfico. Puedes solicitar cualquiera de nuestros prediseños estándar o enviarnos tu propia idea para personalizar el patrón de corte antes de entrar a producción en taller.'
  }
];

export default function Blogs() {
  const [articuloSeleccionado, setArticuloSeleccionado] = useState(null);

  const abrirDetalle = (articulo) => {
    setArticuloSeleccionado(articulo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        {articuloSeleccionado ? (
          /* ==========================================
             DETALLE DE NOTICIA / ANUNCIO
             ========================================== */
          <div className="blog-detalle-wrapper mx-auto">
            <div className="mb-4">
              <Boton
                variante="outline"
                onClick={() => {
                  setArticuloSeleccionado(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ← Volver a Noticias y Novedades
              </Boton>
            </div>

            <article className="hero-tarjeta p-4 p-md-5">
              <Etiqueta variante="solid" className="mb-3">
                {articuloSeleccionado.etiqueta}
              </Etiqueta>
              <p className="text-secondary small mb-2">{articuloSeleccionado.fecha}</p>
              <h1 className="titulo-seccion mb-4">{articuloSeleccionado.titulo}</h1>

              <div className="blog-detalle-img mb-4">
                <img
                  src={articuloSeleccionado.imagen}
                  alt={articuloSeleccionado.titulo}
                  onError={(e) => {
                    e.target.src = articuloSeleccionado.fallbackImg;
                  }}
                />
              </div>

              <p className="hero-descripcion mb-4">{articuloSeleccionado.contenido}</p>

              <div className="d-flex flex-wrap gap-3 pt-3 border-top border-secondary">
                <Boton
                  to={`/cotizador?servicio=${encodeURIComponent(articuloSeleccionado.titulo)}`}
                  variante="orange"
                >
                  🧮 Cotizar Este Servicio Ahora
                </Boton>
                <Boton to="/contacto" variante="outline">
                  ✉️ Consultar Disponibilidad
                </Boton>
              </div>
            </article>
          </div>
        ) : (
          /* ==========================================
             LISTADO DE ANUNCIOS Y PRÓXIMOS SERVICIOS
             ========================================== */
          <div>
            <div className="text-center mb-5">
              <span className="hero-etiqueta mb-3">
                📢 ACTUALIZACIONES DE TALLER &amp; NUEVOS SERVICIOS
              </span>
              <h1 className="titulo-seccion mb-2">BLOG Y NOVEDADES TACAR SPA</h1>
              <p className="text-secondary mb-0">
                Descubre nuestros últimos desarrollos en portones eléctricos pre-armados,
                estructuras metálicas y diseños en corte láser.
              </p>
            </div>

            <div className="row g-4">
              {ARTICULOS_BLOG.map((art) => (
                <div className="col-lg-4 col-md-6" key={art.id}>
                  <article className="linea-trabajo-card">
                    <div className="linea-trabajo-img">
                      <img
                        src={art.imagen}
                        alt={art.titulo}
                        onError={(e) => {
                          e.target.src = art.fallbackImg;
                        }}
                      />
                      <span className="linea-trabajo-badge">{art.etiqueta}</span>
                    </div>

                    <div className="linea-trabajo-body">
                      <small className="text-secondary d-block mb-2">{art.fecha}</small>
                      <h3>{art.titulo}</h3>
                      <p>{art.resumen}</p>
                      <div className="mt-auto">
                        <Boton variante="orange" onClick={() => abrirDetalle(art)}>
                          Leer Anuncio Completo →
                        </Boton>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}