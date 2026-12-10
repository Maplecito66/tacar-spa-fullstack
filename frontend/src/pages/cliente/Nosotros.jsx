import React from 'react';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function Nosotros() {
  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        {/* Cabecera Historia de TACAR SpA */}
        <div className="hero-tarjeta p-4 p-md-5 mb-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="hero-etiqueta mb-3">
                🏭 NUESTRA HISTORIA · METALURGIA Y DISEÑO A MEDIDA
              </span>
              <h1 className="titulo-seccion mb-3">
                CONSTRUIMOS ESTRUCTURAS CON <span className="text-orange">PRECISIÓN Y CARÁCTER</span>
              </h1>
              <p className="hero-descripcion mb-3">
                En <strong>TACAR SpA</strong> nacimos en Santiago con una convicción clara: elevar
                la herrería tradicional hacia la metalurgia arquitectónica de alta precisión. Nos
                especializamos en la fabricación personalizada de portones en corte láser CNC,
                escaleras estructurales, cierres perimetrales y mobiliario industrial en fierro y
                madera noble.
              </p>
              <p className="text-secondary mb-4">
                Cada proyecto combina cálculo estructural en taller con prediseños exclusivos o
                personalizados según la identidad de cada hogar, empresa o faena en la Región
                Metropolitana.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Boton to="/cotizador" variante="orange">
                  🧮 Cotizar Proyecto a Medida
                </Boton>
                <Boton to="/catalogo" variante="outline">
                  Explorar Catálogo
                </Boton>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="catalogo-detalle-img">
                <img
                  src="/img/porton-horizontal.jpg"
                  alt="Trabajos reales en terreno TACAR SpA"
                  onError={(e) => {
                    e.target.src =
                      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80';
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Misión y Visión */}
        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <article className="servicio-card">
              <div className="servicio-numero">01 · MISIÓN</div>
              <h3>Ingeniería y Diseño Personalizado</h3>
              <p className="mb-0">
                Diseñar, fabricar e instalar estructuras metálicas y piezas en corte láser de
                máxima durabilidad, entregando asesoría técnica directa en terreno y cumplimiento
                estricto en cada plazo acordado.
              </p>
            </article>
          </div>

          <div className="col-md-6">
            <article className="servicio-card">
              <div className="servicio-numero">02 · VISIÓN</div>
              <h3>Referentes en Metalurgia Arquitectónica</h3>
              <p className="mb-0">
                Consolidarnos como el taller metalúrgico de confianza en Santiago para proyectos
                residenciales, comerciales e industriales que buscan combinar seguridad estructural
                con terminaciones de primer nivel.
              </p>
            </article>
          </div>
        </div>

        {/* Nuestros Valores */}
        <div className="text-center mb-4">
          <Etiqueta variante="orange" className="mb-2">PILARES DE TALLER</Etiqueta>
          <h2 className="titulo-seccion">NUESTROS VALORES</h2>
        </div>

        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <article className="servicio-card">
              <div className="servicio-numero">⚡ PRECISIÓN</div>
              <h3>Corte Láser y Soldadura MIG</h3>
              <p className="mb-0">
                Trabajamos con planos milimétricos, perfiles certificados y uniones limpias para
                garantizar estabilidad y estética impecable en cada estructura.
              </p>
            </article>
          </div>

          <div className="col-lg-4 col-md-6">
            <article className="servicio-card">
              <div className="servicio-numero">🎨 IDENTIDAD</div>
              <h3>Prediseños y Piezas Únicas</h3>
              <p className="mb-0">
                Adaptamos nuestros catálogos de calados en corte láser o desarrollamos desde cero
                el diseño que refleja la personalidad de tu fachada o espacio.
              </p>
            </article>
          </div>

          <div className="col-lg-4 col-md-12">
            <article className="servicio-card">
              <div className="servicio-numero">🛡️ COMPROMISO</div>
              <h3>Garantía y Atención Directa</h3>
              <p className="mb-0">
                Acompañamos todo el proceso: rectificación de medidas en obra, fabricación en
                taller propio y montaje final con respaldo formal de empresa SpA.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}