import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/cliente/organisms/Layout';

// Páginas Cliente (ve creándolas en src/pages/cliente/ según avances)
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
      {/* Rutas públicas y de cliente envueltas en el Layout (Navbar + Footer) */}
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

      {/* Redirección por defecto si la ruta no existe */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;