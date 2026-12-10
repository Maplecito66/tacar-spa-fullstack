import React from 'react';
import './molecules.css';

export default function InfoContactoCard({ icono, titulo, subtitulo, children }) {
  return (
    <article className="mol-contacto-card">
      <div className="mol-contacto-icon">{icono}</div>
      <h3>{titulo}</h3>
      <p className="mol-contacto-sub">{subtitulo}</p>
      <div>{children}</div>
    </article>
  );
}