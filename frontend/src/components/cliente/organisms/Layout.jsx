import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import './organisms.css';

export default function Layout() {
    const telefonoWsp = '56932147684';
  const mensajeWsp = encodeURIComponent(
    'Hola TACAR SpA, me gustaría hacer una consulta sobre un proyecto de herrería/estructura.'
  );

  return (
    <div className="site-wrapper">
      <Navbar />

      <main className="site-main">
        <Outlet />
      </main>

      <a
        href={`https://wa.me/${telefonoWsp}?text=${mensajeWsp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float-btn"
      >
        💬 WhatsApp Directo
      </a>

      <Footer />
    </div>
  );
}