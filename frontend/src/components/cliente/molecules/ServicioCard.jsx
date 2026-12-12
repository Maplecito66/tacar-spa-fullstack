import React from 'react';
import { Link } from 'react-router-dom';
import Boton from '../atoms/Boton';
import Etiqueta from '../atoms/Etiqueta';
import './molecules.css';

export default function ServicioCard({ servicio, onAgregarCarrito, onCotizar }) {
  const precio = Number(servicio.precioBase || servicio.precio || 0);
  const esPrecioFijo = precio > 0;
  const rutaDetalle = `/catalogo/${servicio.id}`;

  const formatearCLP = (valor) =>
    Number(valor).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

  return (
    <article className="mol-servicio-card">
      <div className="mol-servicio-img-wrap">
        <Link to={rutaDetalle} aria-label={`Ver detalle de ${servicio.nombre}`}>
          <img
            src={
              servicio.imagen ||
              servicio.imagenUrl ||
              '/Porton_corte_laser.jpg'
            }
            alt={servicio.nombre}
            onError={(e) => {
              e.target.src = '/Porton_corte_laser.jpg';
            }}
          />
        </Link>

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
        <h3 className="mol-servicio-title">
          <Link to={rutaDetalle} className="text-decoration-none text-reset">
            {servicio.nombre}
          </Link>
        </h3>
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
          <Boton to={rutaDetalle} variante="outline">
            🔍 Ver Detalle
          </Boton>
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