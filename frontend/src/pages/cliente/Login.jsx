import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import FloatingLabel from 'react-bootstrap/FloatingLabel';
import Form from 'react-bootstrap/Form';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const redirigirSegunRol = (usuario) => {
    const correo = (usuario.email || '').toLowerCase();
    const esAdmin = Boolean(
      usuario.esadmin === true ||
      usuario.esadmin === 1 ||
      usuario.esAdmin === true ||
      usuario.esAdmin === 1 ||
      correo.endsWith('@tacar.cl') ||
      correo.endsWith('@vendedor.tacar.cl') ||
      correo === 'gestiondigital.tacar@gmail.com'
    );

    navigate(esAdmin ? '/admin' : '/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const resultado = await iniciarSesion(email.trim().toLowerCase(), password);

      if (resultado.exito) {
        redirigirSegunRol(resultado.usuario);
      } else {
        setError(resultado.mensaje || 'Correo o contraseña incorrectos.');
      }
    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      setError('No se pudo conectar con el servidor Spring Boot.');
    } finally {
      setCargando(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setCargando(true);

    try {
      const decoded = jwtDecode(credentialResponse.credential);
      const emailGoogle = decoded.email.toLowerCase();

      const resCheck = await apiFetch('/usuarios');
      let usuarioBD = null;

      if (resCheck.ok) {
        const usuarios = await resCheck.json();
        usuarioBD = usuarios.find((u) => u.email && u.email.toLowerCase() === emailGoogle);
      }

      if (!usuarioBD) {
        setError('Tu cuenta de Google no está registrada en TACAR SpA. Por favor regístrate primero.');
        setCargando(false);
        return;
      }

      const passwordGoogle = usuarioBD.password || 'GoogleOAuthUser';
      const resLogin = await iniciarSesion(usuarioBD.email, passwordGoogle);

      if (resLogin.exito) {
        redirigirSegunRol(resLogin.usuario || usuarioBD);
      } else {
        setError('No se pudo validar el usuario en la base de datos.');
      }
    } catch (err) {
      console.error('Error autenticando con Google en Login:', err);
      setError('Ocurrió un error al autenticar la cuenta de Google.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="login-wrapper">
      <div className="login-card-split">
        <div className="login-image-side">
          <img
            src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1000&q=80"
            alt="Taller Metalúrgico TACAR SpA"
          />
          <div className="login-image-overlay">
            <span className="hero-etiqueta mb-2">🏭 PORTAL CLIENTES &amp; TALLER</span>
            <h3>Bienvenido a TACAR SpA</h3>
            <p>
              Ingresa para gestionar tus compras de mobiliario industrial, revisar tus órdenes y
              hacer seguimiento a tus cotizaciones en corte láser.
            </p>
          </div>
        </div>

        <div className="login-form-side">
          <h1 className="titulo-seccion text-center mb-4">INICIAR SESIÓN</h1>

          <div className="mb-4 d-flex flex-column align-items-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('La autenticación con Google falló.')}
              text="signin_with"
              shape="pill"
              locale="es"
            />
            <div className="separator-text mt-3">
              <span>O CON TU CORREO</span>
            </div>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group mb-3">
              <FloatingLabel controlId="login-email" label="Correo Electrónico">
                <Form.Control
                  type="email"
                  className="form-input-dark"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@gmail.com"
                  required
                />
              </FloatingLabel>
            </div>

            <div className="form-group mb-4">
              <FloatingLabel controlId="login-password" label="Contraseña">
                <Form.Control
                  type="password"
                  className="form-input-dark"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </FloatingLabel>
            </div>

            <div className="d-grid">
              <Boton type="submit" variante="orange" disabled={cargando}>
                {cargando ? 'Ingresando...' : 'Ingresar a mi Cuenta'}
              </Boton>
            </div>
          </form>

          <p className="form-footer-text">
            ¿Aún no tienes cuenta?{' '}
            <Link to="/registro" className="link-bold-primary">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}