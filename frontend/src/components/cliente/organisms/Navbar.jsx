import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { apiFetch } from '../../../service/api';
import Boton from '../atoms/Boton';
import './organisms.css';

export default function Navbar() {
  const { usuario, cerrarSesion, esAdministrador } = useAuth();
  const { obtenerTotalItems } = useCart();
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState([]);
  const [dropdownAbierto, setDropdownAbierto] = useState(false);
  const [menuMobileAbierto, setMenuMobileAbierto] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    apiFetch('/categorias')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCategorias(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error cargando categorías:', err));

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    cerrarSesion();
    navigate('/');
    setMenuMobileAbierto(false);
  };

  return (
    <header className="tacar-header">
      {/* Topbar Cobertura y Correos */}
      <div className="tacar-topbar">
        <div className="tacar-container topbar-inner">
          <span>
            Cobertura directa: <strong>Las Condes · La Florida · Puente Alto · Santiago Centro</strong>
          </span>
          <div className="topbar-emails">
            <a href="mailto:gestiondigital.tacar@gmail.com">✉ gestiondigital.tacar@gmail.com</a>
            <a href="mailto:cotizaciones@estructurastacar.cl">✉ cotizaciones@estructurastacar.cl</a>
          </div>
        </div>
      </div>

      {/* Navbar Principal */}
      <div className="tacar-navbar">
        <div className="tacar-container navbar-inner">
          <Link to="/" className="tacar-logo-box" onClick={() => setMenuMobileAbierto(false)}>
            <img src="/logo-tacar.svg.svg" alt="TACAR SpA" />
          </Link>

          <button
            type="button"
            className="btn-hamburger"
            onClick={() => setMenuMobileAbierto((prev) => !prev)}
            aria-label="Menú"
          >
            {menuMobileAbierto ? '✕' : '☰'}
          </button>

          <nav className={`tacar-nav-links ${menuMobileAbierto ? 'open' : ''}`}>
            <Link to="/" onClick={() => setMenuMobileAbierto(false)}>Inicio</Link>

            <div className="nav-dropdown" ref={dropdownRef}>
              <Link to="/catalogo" onClick={() => setMenuMobileAbierto(false)}>
                Metalurgia &amp; Muebles
              </Link>
              <button
                type="button"
                className="dropdown-arrow"
                onClick={() => setDropdownAbierto((prev) => !prev)}
              >
                ▼
              </button>
              {dropdownAbierto && (
                <div className="dropdown-menu-dark">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownAbierto(false);
                      navigate('/catalogo');
                    }}
                  >
                    Ver Todo el Catálogo
                  </button>
                  {categorias.map((cat) => (
                    <button
                      key={cat.idCategoria || cat.id}
                      type="button"
                      onClick={() => {
                        setDropdownAbierto(false);
                        navigate(`/catalogo?cat=${encodeURIComponent(cat.nombreCategoria || cat.nombre)}`);
                      }}
                    >
                      {cat.nombreCategoria || cat.nombre}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/cotizador"
              className="nav-link-destacado"
              onClick={() => setMenuMobileAbierto(false)}
            >
              🧮 Cotizador Rápido
            </Link>

            <Link to="/nosotros" onClick={() => setMenuMobileAbierto(false)}>Nosotros</Link>
            <Link to="/blog" onClick={() => setMenuMobileAbierto(false)}>Trabajos &amp; Blog</Link>
            <Link to="/contacto" onClick={() => setMenuMobileAbierto(false)}>Contacto</Link>
          </nav>

          {/* Acciones Derecha: Botón naranja Carrito(0) + Usuario */}
          <div className="tacar-nav-actions">
            <Boton to="/carrito" variante="orange" onClick={() => setMenuMobileAbierto(false)}>
              🛒 Carrito ({obtenerTotalItems()})
            </Boton>

            {usuario ? (
              <div className="user-pill">
                <span>{usuario.nombre ? usuario.nombre.split(' ')[0] : 'Cliente'}</span>
                {esAdministrador() && (
                  <Link to="/admin" className="badge-admin-nav">Admin</Link>
                )}
                <button type="button" onClick={handleLogout} className="btn-logout-mini">
                  Salir
                </button>
              </div>
            ) : (
              <Boton to="/login" variante="outline" onClick={() => setMenuMobileAbierto(false)}>
                Ingresar
              </Boton>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}