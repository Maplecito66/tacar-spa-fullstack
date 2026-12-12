import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../service/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [sesion, setSesion] = useState(() => {
    try {
      const guardado = localStorage.getItem('tacar_usuarioActivo');
      const token = localStorage.getItem('tacar_token');
      const usuario = guardado ? JSON.parse(guardado) : null;
      if (usuario && token) return { usuario, token };
    } catch {
      // Si los datos guardados no son válidos, iniciar sin sesión.
    }
    return { usuario: null, token: null };
  });

  const { usuario, token } = sesion;

  const guardarSesion = (data) => {
    localStorage.setItem('tacar_usuarioActivo', JSON.stringify(data.usuario));
    localStorage.setItem('tacar_token', data.token);
    setSesion({ usuario: data.usuario, token: data.token });
    return { exito: true, usuario: data.usuario, token: data.token };
  };

  const cerrarSesion = () => {
    localStorage.removeItem('tacar_usuarioActivo');
    localStorage.removeItem('tacar_token');
    setSesion({ usuario: null, token: null });
  };

  useEffect(() => {
    const limpiarSesion = () => setSesion({ usuario: null, token: null });
    window.addEventListener('tacar:sesion-vencida', limpiarSesion);
    return () => window.removeEventListener('tacar:sesion-vencida', limpiarSesion);
  }, []);

  const autenticar = async (endpoint, credenciales, mensajeError) => {
    try {
      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(credenciales),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token && data.usuario) return guardarSesion(data);
      return { exito: false, mensaje: data.mensaje || data.message || mensajeError };
    } catch {
      return { exito: false, mensaje: 'Error de conexión con el servidor Tacar.' };
    }
  };

  const iniciarSesion = (email, password) => autenticar(
      '/usuarios/login', { email, password }, 'Correo o contraseña incorrectos.'
  );

  const iniciarSesionGoogle = (credential) => autenticar(
      '/auth/google', { credential }, 'No se pudo iniciar sesión con Google.'
  );

  const registrarUsuario = async (datosNuevoUsuario) => {
    try {
      const emailLimpio = (datosNuevoUsuario.email || '').trim().toLowerCase();
      const resCrear = await apiFetch('/usuarios', {
        method: 'POST',
        body: JSON.stringify({
          nombre: datosNuevoUsuario.nombre,
          email: emailLimpio,
          password: datosNuevoUsuario.password,
          direccion: datosNuevoUsuario.direccion || '',
          region: datosNuevoUsuario.region || '',
          comuna: datosNuevoUsuario.comuna || '',
          telefono: datosNuevoUsuario.telefono || '',
        }),
      });
      if (resCrear.ok) return await iniciarSesion(emailLimpio, datosNuevoUsuario.password);
      const errData = await resCrear.json().catch(() => ({}));
      return {
        exito: false,
        mensaje: errData.mensaje || errData.message || 'El correo ya está registrado o los datos son inválidos.',
      };
    } catch {
      return { exito: false, mensaje: 'Error al conectar con la base de datos.' };
    }
  };

  const esAdministrador = () => usuario?.esadmin === true;

  return (
      <AuthContext.Provider value={{
        usuario,
        token,
        iniciarSesion,
        iniciarSesionGoogle,
        registrarUsuario,
        cerrarSesion,
        esAdministrador,
        login: iniciarSesion,
        logout: cerrarSesion,
        isAdmin: esAdministrador,
      }}>
        {children}
      </AuthContext.Provider>
  );
};
