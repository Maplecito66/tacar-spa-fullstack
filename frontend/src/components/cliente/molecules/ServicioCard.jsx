import React from 'react';
import Boton from '../atoms/Boton';
import Etiqueta from '../atoms/Etiqueta';
import './molecules.css';

export default function ServicioCard({ servicio, onAgregarCarrito, onCotizar }) {
  const precio = Number(servicio.precioBase || servicio.precio || 0);
  const esPrecioFijo = precio > 0;

  const formatearCLP = (valor) =>
    Number(valor).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  return (
    <article className="mol-servicio-card">
      <div className="mol-servicio-img-wrap">
        <img
          src={servicio.imagenUrl || servicio.imagen || 'https://via.placeholder.com/400x260?text=TACAR+SpA'}
          alt={servicio.nombre}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x260?text=TACAR+SpA';
          }}
        />
        {servicio.categoria && (
          <div className="mol-servicio-badge-pos">
            <Etiqueta variante="solid">
              {typeof servicio.categoria === 'object'
                ? servicio.categoria.nombreCategoria || servicio.categoria.nombre
                : servicio.categoria}
            </Etiqueta>
          </div>
        )}
      </div>

      <div className="mol-servicio-body">
        <h3 className="mol-servicio-title">{servicio.nombre}</h3>
        <p className="mol-servicio-desc">{servicio.descripcion}</p>

        <div className="mol-servicio-precio">
          {esPrecioFijo ? formatearCLP(precio) : 'Fabricación a Medida'}
        </div>

        <div className="mol-servicio-actions">
          {esPrecioFijo && onAgregarCarrito && (
            <Boton variante="orange" onClick={() => onAgregarCarrito(servicio)}>
              🛒 Agregar al Carrito
            </Boton>
          )}
          {onCotizar && (
            <Boton variante="outline" onClick={() => onCotizar(servicio)}>
              📐 Cotizar a Medida
            </Boton>
          )}
        </div>
      </div>
    </article>
  );
}