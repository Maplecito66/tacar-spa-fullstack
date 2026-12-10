import React from 'react';
import { Link } from 'react-router-dom';
import './atoms.css';

export default function Boton({
  children,
  variante = 'orange',
  to,
  href,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}) {
  const clases = `atom-btn atom-btn-${variante} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={clases} onClick={onClick}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={clases}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={clases} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}