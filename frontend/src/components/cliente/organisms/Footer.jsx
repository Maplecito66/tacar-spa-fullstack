import React from 'react';
import './organisms.css';

export default function Footer() {
  return (
    <footer className="tacar-footer">
      <div className="tacar-container footer-inner">
        <div>
          <strong className="font-display">
            TACAR <span className="text-orange">SPA</span>
          </strong>
          <span>
            {' '}— Diseño y Fabricación · Metalurgia, Portones Corte Láser, Escaleras y Muebles
          </span>
        </div>
        <div>
          Dominio oficial: <strong>www.estructurastacar.cl</strong>
        </div>
      </div>
    </footer>
  );
}