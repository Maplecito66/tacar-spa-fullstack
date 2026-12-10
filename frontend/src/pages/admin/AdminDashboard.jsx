import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Boton from '../../components/cliente/atoms/Boton';
import Etiqueta from '../../components/cliente/atoms/Etiqueta';

export default function AdminDashboard() {
  const { usuario } = useAuth();

  return (
    <section className="servicios-tacar py-5">
      <div className="tacar-container py-5">
        <div className="configurador-wrapper mx-auto text-center">
          <Etiqueta variante="orange" className="mb-3">
            🚧 MÓDULO ADMINISTRATIVO EN CONSTRUCCIÓN
          </Etiqueta>

          <h1 className="titulo-seccion mb-3">
            PANEL DE GESTIÓN <span className="text-orange">TACAR SPA</span>
          </h1>

          <p className="text-secondary mb-4">
            Bienvenido{usuario?.nombre ? `, ${usuario.nombre}` : ''}. Estamos habilitando los
            módulos internos de administración de catálogo, seguimiento de cotizaciones, órdenes
            Webpay y exportación de reportes Excel.
          </p>

          <div className="row g-3 text-start mb-4">
            <div className="col-md-4">
              <div className="hero-tarjeta p-3 h-100">
                <small className="text-orange fw-bold">PRÓXIMAMENTE</small>
                <h2 className="h6 mt-1 mb-1">Catálogo &amp; Precios</h2>
                <p className="text-secondary small mb-0">
                  Alta y edición de portones, escaleras y muebles industriales.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="hero-tarjeta p-3 h-100">
                <small className="text-orange fw-bold">PRÓXIMAMENTE</small>
                <h2 className="h6 mt-1 mb-1">Cotizaciones &amp; Planos</h2>
                <p className="text-secondary small mb-0">
                  Gestión de solicitudes, presupuestos y archivos adjuntos.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="hero-tarjeta p-3 h-100">
                <small className="text-orange fw-bold">PRÓXIMAMENTE</small>
                <h2 className="h6 mt-1 mb-1">Órdenes &amp; Reportes Excel</h2>
                <p className="text-secondary small mb-0">
                  Control de ventas Webpay Plus y descarga de historial.
                </p>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-center flex-wrap gap-3">
            <Boton to="/" variante="orange">
              ← Volver al Sitio Principal
            </Boton>
            <Boton to="/catalogo" variante="outline">
              Ver Catálogo Público
            </Boton>
          </div>
        </div>
      </div>
    </section>
  );
}