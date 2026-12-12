import React from 'react';
import { Link } from 'react-router-dom';
import { BLOGS_LANZAMIENTOS } from '../../data/blogsData';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function Blogs() {
  const formatearCLP = (valor) =>
    Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-3">
        <div className="mb-5">
          <span className="hero-etiqueta mb-2">📰 NOVEDADES &amp; PRÓXIMOS LANZAMIENTOS</span>
          <h1 className="titulo-seccion mb-2">
            BLOG &amp; NUEVOS DESARROLLOS <span className="text-orange">TACAR SPA</span>
          </h1>
          <p className="text-secondary mb-0">
            Conoce en primicia los nuevos sistemas automatizados y estructuras modulares que
            estamos fabricando en nuestro taller metalúrgico.
          </p>
        </div>

        <div className="row g-4">
          {BLOGS_LANZAMIENTOS.map((post) => (
            <div key={post.id} className="col-lg-6">
              <article className="hero-tarjeta h-100 d-flex flex-column overflow-hidden p-0">
                <Link to={`/blog/${post.slug}`} className="blog-card-img-link">
                  <img
                    src={post.imagen}
                    alt={post.titulo}
                    className="blog-card-img"
                  />
                </Link>

                <div className="p-4 d-flex flex-column flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                    <Etiqueta variante="orange">{post.etiqueta}</Etiqueta>
                    <small className="text-secondary">{post.fecha}</small>
                  </div>

                  <h2 className="h4 mb-3">{post.titulo}</h2>

                  <p className="text-secondary mb-4 flex-grow-1">{post.resumen}</p>

                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-3 border-top border-secondary">
                    <div>
                      <small className="text-secondary d-block">Valor Referencial Lanzamiento</small>
                      <strong className="text-orange fs-5">
                        {formatearCLP(post.valorLanzamiento)}
                      </strong>
                    </div>

                    <Boton to={`/blog/${post.slug}`} variante="orange">
                      Ver Detalle y Especificaciones →
                    </Boton>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}