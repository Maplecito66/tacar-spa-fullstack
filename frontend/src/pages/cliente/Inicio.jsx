import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

export default function Inicio() {
  const [servicioHero, setServicioHero] = useState(null);
  const [lineasTaller, setLineasTaller] = useState([]);

  useEffect(() => {
    const cargarDatosInicio = async () => {
      try {
        const [resServicios, resCategorias] = await Promise.all([
          apiFetch('/servicios'),
          apiFetch('/categorias')
        ]);

        if (resServicios.ok) {
          const servicios = await resServicios.json();
          if (Array.isArray(servicios) && servicios.length > 0) {
            setServicioHero(servicios[0]);
          }
        }

        if (resCategorias.ok) {
          const categorias = await resCategorias.json();
          if (Array.isArray(categorias)) {
            setLineasTaller(categorias.slice(0, 2));
          }
        }
      } catch (err) {
        console.error('Error al cargar datos de Inicio desde Spring Boot:', err);
      }
    };

    cargarDatosInicio();
  }, []);

  return (
    <section className="hero-tacar">
      <div className="tacar-container">
        <div className="row align-items-center g-5">
          {/* Columna Izquierda: Mensaje Principal y Acciones */}
          <div className="col-lg-7">
            <span className="hero-etiqueta mb-3">
              🔥 TACAR SPA · METALURGIA DE PRECISIÓN &amp; MOBILIARIO A MEDIDA
            </span>

            <h1 className="hero-titulo mb-4">
              PORTONES EN <span className="text-orange">CORTE LÁSER,</span> ESCALERAS Y MUEBLES INDUSTRIALES
            </h1>

            <p className="hero-descripcion mb-4">
              Diseñamos, fabricamos e instalamos estructuras metálicas arquitectónicas y
              mobiliario en fierro y madera de alta resistencia. Atención personalizada a
              domicilio y empresas en <strong>Las Condes, La Florida, Puente Alto y Santiago Centro</strong>.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-5">
              <Boton to="/cotizador" variante="orange">
                🧮 Armar mi Cotización en 30 Segundos
              </Boton>
              <Boton to="/blog" variante="outline">
                🖼️ Ver Portafolio de Obras
              </Boton>
            </div>

            {/* 3 Puntos Clave Inferiores del Mockup */}
            <div className="row g-3 hero-puntos-clave">
              <div className="col-sm-4">
                <div className="hero-punto-item">
                  <span className="text-orange">●</span>
                  <div>
                    <strong>Corte Láser CNC</strong>
                    <p>Diseños exclusivos en acero</p>
                  </div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="hero-punto-item">
                  <span className="text-orange">●</span>
                  <div>
                    <strong>2 Líneas de Taller</strong>
                    <p>Estructuras + Muebles</p>
                  </div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="hero-punto-item">
                  <span className="text-orange">●</span>
                  <div>
                    <strong>Empresa SpA</strong>
                    <p>Garantía y facturación</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Tarjeta Especialidad desde la Base de Datos */}
          <div className="col-lg-5">
            <div className="hero-tarjeta">
              <div className="hero-foto-inicio">
                <img
                  src={
                    servicioHero?.imagenUrl ||
                    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80'
                  }
                  alt={servicioHero?.nombre || 'Portones con paneles en corte láser y escaleras'}
                />
                <div className="hero-foto-degradado" />
                <div className="hero-foto-texto">
                  <span className="hero-especialidad">ESPECIALIDAD #1</span>
                  <h3 className="hero-foto-titulo">
                    {servicioHero?.nombre || 'PORTONES CON PANELES EN CORTE LÁSER & ESCALERAS'}
                  </h3>
                  <p className="hero-foto-sub">
                    Fabricación a medida e instalación completa en terreno
                  </p>
                </div>
              </div>

              <div className="row g-2 mt-2">
                {lineasTaller.length >= 2 ? (
                  lineasTaller.map((cat) => (
                    <div className="col-6" key={cat.idCategoria || cat.id}>
                      <div className="hero-mini-tarjeta d-flex align-items-start gap-2">
                        <span className="text-orange fs-5">▣</span>
                        <div>
                          <strong>{cat.nombreCategoria || cat.nombre}</strong>
                          <p>{cat.descripcion}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="col-6">
                      <div className="hero-mini-tarjeta d-flex align-items-start gap-2">
                        <span className="text-orange fs-5">▣</span>
                        <div>
                          <strong>Portones y Escaleras</strong>
                          <p>Seguridad y diseño</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="hero-mini-tarjeta d-flex align-items-start gap-2">
                        <span className="text-orange fs-5">▣</span>
                        <div>
                          <strong>Muebles Industriales</strong>
                          <p>Fierro y madera noble</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}