import React from 'react';
import './atoms.css';

export default function Etiqueta({ children, variante = 'orange', className = '' }) {
  return (
    <span className={`atom-badge atom-badge-${variante} ${className}`.trim()}>
      {children}
    </span>
  );
}