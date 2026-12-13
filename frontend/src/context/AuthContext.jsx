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

  const esCorreoAdmin = (email) => {
    const correo = (email || '').trim().toLowerCase();
    return (
      correo.endsWith('@estructurastacar.cl') ||
      correo === 'gestiondigital.tacar@gmail.com'
    );
  };

  const iniciarSesion = async (email, password) => {
    try {
      const res = await apiFetch('/usuarios/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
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
      const rolAdmin = esCorreoAdmin(emailLimpio);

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
          esadmin: rolAdmin,
        }),
      });

      if (resCrear.ok) {
        return await iniciarSesion(emailLimpio, datosNuevoUsuario.password);
      }

      const errData = await resCrear.json().catch(() => ({}));
      return {
        exito: false,
        mensaje:
          errData.mensaje || 'El correo electrónico ya está registrado o los datos son inválidos.',
      };
    } catch {
      return { exito: false, mensaje: 'Error al conectar con la base de datos.' };
    }
  };

  const iniciarSesionGoogle = async (credential, modo = 'login') => {
    try {
      const response = await apiFetch('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential, token: credential, modo }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          exito: false,
          noRegistrado: response.status === 404,
          mensaje: data.mensaje || data.error || 'No se pudo iniciar sesión con Google.',
        };
      }

      // Guardar JWT y usuario devueltos por Spring Boot
      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
      }

      const usuarioObj = data.usuario || data;
      setUsuario(usuarioObj);
      localStorage.setItem('usuarioActivo', JSON.stringify(usuarioObj));

      return { exito: true, usuario: usuarioObj, token: data.token };
    } catch (error) {
      console.error('Error en iniciarSesionGoogle:', error);
      return { exito: false, mensaje: 'Error de conexión con el servidor.' };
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
    return Boolean(
      usuario.esadmin === true ||
      usuario.esadmin === 1 ||
      usuario.esAdmin === true ||
      esCorreoAdmin(usuario.email)
    );
  };

  return (
    <AuthContext.Provider
      value={{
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};