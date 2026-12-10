import React, { createContext, useContext, useState } from 'react';
import { apiFetch } from '../service/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => {
    try {
      const guardado = localStorage.getItem('usuarioActivo');
      return guardado ? JSON.parse(guardado) : null;
    } catch {
      localStorage.removeItem('usuarioActivo');
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  const iniciarSesion = async (email, password) => {
    try {
      const res = await apiFetch('/usuarios/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.token) {
        setUsuario(data.usuario);
        setToken(data.token);
        localStorage.setItem('usuarioActivo', JSON.stringify(data.usuario));
        localStorage.setItem('token', data.token);
        return { exito: true, usuario: data.usuario, token: data.token };
      }
      return {
        exito: false,
        mensaje: data.mensaje || 'Credenciales inválidas. Revisa tu correo y contraseña.',
      };
    } catch {
      return { exito: false, mensaje: 'Error de conexión con el servidor Tacar.' };
    }
  };

  const registrarUsuario = async (datosNuevoUsuario) => {
    try {
      const emailLimpio = (datosNuevoUsuario.email || '').trim().toLowerCase();
      const esAdminTacar =
        emailLimpio.endsWith('@tacar.cl') ||
        emailLimpio.endsWith('@vendedor.tacar.cl') ||
        emailLimpio === 'gestiondigital.tacar@gmail.com';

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
          esadmin: Boolean(datosNuevoUsuario.esadmin ?? esAdminTacar),
        }),
      });

      if (resCrear.ok) {
        return await iniciarSesion(emailLimpio, datosNuevoUsuario.password);
      }

      const errData = await resCrear.json().catch(() => ({}));
      return {
        exito: false,
        mensaje: errData.mensaje || 'El correo electrónico ya está registrado o los datos son inválidos.',
      };
    } catch {
      return { exito: false, mensaje: 'Error al conectar con la base de datos.' };
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem('usuarioActivo');
    localStorage.removeItem('token');
  };

  const esAdministrador = () => {
    if (!usuario) return false;
    const correo = (usuario.email || '').toLowerCase();
    return Boolean(
      usuario.esadmin === true ||
      usuario.esadmin === 1 ||
      usuario.esAdmin === true ||
      usuario.esAdmin === 1 ||
      correo.endsWith('@tacar.cl') ||
      correo.endsWith('@vendedor.tacar.cl') ||
      correo === 'gestiondigital.tacar@gmail.com'
    );
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
        esAdministrador,
        login: iniciarSesion,
        logout: cerrarSesion,
        isAdmin: esAdministrador,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};