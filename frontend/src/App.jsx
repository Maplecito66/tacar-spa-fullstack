import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/cliente/organisms/Layout';

// =========================================
// COMPONENTES ADMINISTRATIVOS
// =========================================

import AdminLayout from './components/admin/AdminLayout';
import RutaAdministrador from './components/admin/RutaAdministrador';

// =========================================
// PÁGINAS ADMINISTRATIVAS
// =========================================

import AdminDashboard from './pages/admin/AdminDashboard';
import CotizacionesAdmin from './pages/admin/CotizacionesAdmin';
import Ordenes from './pages/admin/Ordenes';
import ServiciosAdmin from './pages/admin/ServiciosAdmin';
import CategoriasAdmin from './pages/admin/CategoriasAdmin';
import UsuariosAdmin from './pages/admin/UsuariosAdmin';
import ReportesAdmin from './pages/admin/ReportesAdmin';
import PerfilAdmin from './pages/admin/PerfilAdmin';

// =========================================
// PÁGINAS CLIENTE
// =========================================

import Inicio from './pages/cliente/Inicio';
import Catalogo from './pages/cliente/Catalogo';
import CotizadorRapido from './pages/cliente/CotizadorRapido';
import Nosotros from './pages/cliente/Nosotros';
import Blogs from './pages/cliente/Blogs';
import Contacto from './pages/cliente/Contacto';
import Carrito from './pages/cliente/Carrito';
import Comprar from './pages/cliente/Comprar';
import RetornoWebpay from './pages/cliente/RetornoWebpay';
import Login from './pages/cliente/Login';
import Registro from './pages/cliente/Registro';

import './App.css';

function App() {

  return (
      <Routes>

        {/* =========================================
                RUTAS CLIENTE
                ========================================= */}

        <Route path="/" element={<Layout />}>

          <Route index element={<Inicio />} />

          <Route path="catalogo" element={<Catalogo />} />

          <Route path="cotizador" element={<CotizadorRapido />} />

          <Route path="nosotros" element={<Nosotros />} />

          <Route path="blog" element={<Blogs />} />

          <Route path="contacto" element={<Contacto />} />

          <Route path="carrito" element={<Carrito />} />

          <Route path="comprar" element={<Comprar />} />

          <Route path="retorno-webpay" element={<RetornoWebpay />} />

          <Route path="login" element={<Login />} />

          <Route path="registro" element={<Registro />} />

        </Route>

        {/* =========================================
                RUTAS ADMINISTRATIVAS
                ========================================= */}

        <Route
            path="/admin"
            element={
              <RutaAdministrador>
                <AdminLayout />
              </RutaAdministrador>
            }
        >

          <Route index element={<AdminDashboard />} />

          <Route
              path="cotizaciones"
              element={<CotizacionesAdmin />}
          />

          <Route
              path="ordenes"
              element={<Ordenes />}
          />

          <Route
              path="servicios"
              element={<ServiciosAdmin />}
          />

          <Route
              path="categorias"
              element={<CategoriasAdmin />}
          />

          <Route
              path="usuarios"
              element={<UsuariosAdmin />}
          />

          <Route
              path="reportes"
              element={<ReportesAdmin />}
          />

          <Route
              path="perfil"
              element={<PerfilAdmin />}
          />

          <Route
              path="*"
              element={<Navigate to="/admin" replace />}
          />

        </Route>

        {/* REDIRECCIÓN POR DEFECTO */}

        <Route
            path="*"
            element={<Navigate to="/" replace />}
        />

      </Routes>
  );
}

export default App;