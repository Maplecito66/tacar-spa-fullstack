import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BLOGS_LANZAMIENTOS } from '../../data/blogsData';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function DetalleBlog() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const post = BLOGS_LANZAMIENTOS.find((item) => item.slug === slug || item.id === slug);

  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  if (!post) {
    return (
      <section className="servicios-tacar py-5">
        <div className="tacar-container py-5 text-center">
          <h1 className="titulo-seccion mb-3">ARTÍCULO NO ENCONTRADO</h1>
          <p className="text-secondary mb-4">
            La publicación solicitada no existe o fue movida.
          </p>
          <Boton to="/blog" variante="orange">
            ← Volver al Blog
          </Boton>
        </div>
      </section>
    );
  }

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="mb-4">
          <Boton to="/blog" variante="outline">
            ← Volver a Novedades y Blog
          </Boton>
        </div>

        <article className="hero-tarjeta p-4 p-md-5">
          <div className="row g-4 align-items-start mb-4">
            <div className="col-lg-6">
              <div className="detalle-servicio-img-box">
                <img
                  src={post.imagen}
                  alt={post.titulo}
                  className="detalle-servicio-img"
                />
              </div>
            </div>

            <div className="col-lg-6">
              <Etiqueta variante="orange" className="mb-3">
                {post.etiqueta}
              </Etiqueta>

              <h1 className="titulo-seccion mb-3">{post.titulo}</h1>

              <div className="p-3 rounded bg-dark border border-secondary mb-3">
                <small className="text-secondary d-block text-uppercase">
                  Valor Estimado de Lanzamiento
                </small>
                <div className="carrito-total-valor">{formatearCLP(post.valorLanzamiento)}</div>
                <small className="text-secondary">{post.unidadValor}</small>
              </div>

              <p className="text-success small fw-bold mb-4">● {post.disponibilidad}</p>

              <div className="d-flex flex-wrap gap-3">
                <Boton
                  variante="orange"
                  onClick={() =>
                    navigate(`/cotizador?servicio=${encodeURIComponent(post.titulo)}`)
                  }
                >
                  📐 Reservar / Cotizar Medidas
                </Boton>
                <Boton to="/contacto" variante="outline">
                  Consultar con un Especialista
                </Boton>
              </div>
            </div>
          </div>

          <hr className="configurador-divider my-4" />

          <div className="row g-4">
            <div className="col-lg-7">
              <h2 className="h4 text-uppercase mb-3">Descripción del Nuevo Producto</h2>
              {post.descripcionExtensa.split('\n\n').map((parrafo, idx) => (
                <p key={idx} className="text-light mb-3">
                  {parrafo}
                </p>
              ))}
            </div>

            <div className="col-lg-5">
              <div className="p-4 rounded bg-dark border border-secondary h-100">
                <h2 className="h5 text-uppercase text-orange mb-3">
                  Especificaciones Técnicas Destacadas
                </h2>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                  {post.especificaciones.map((spec, idx) => (
                    <li key={idx} className="d-flex align-items-start gap-2 small text-light">
                      <span className="text-orange fw-bold">✓</span>
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}