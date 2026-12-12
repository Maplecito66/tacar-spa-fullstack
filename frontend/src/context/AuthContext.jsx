import React, { createContext, useContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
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
      const decoded = jwtDecode(credential);
      const emailGoogle = (decoded.email || '').trim().toLowerCase();
      const nombreGoogle = decoded.name || emailGoogle.split('@')[0];

      // 1. Verificar si el usuario ya existe en Spring Boot (si /usuarios es público)
      const resCheck = await apiFetch('/usuarios');
      let usuarioBD = null;
      let pudoVerificarLista = false;

      if (resCheck.ok) {
        pudoVerificarLista = true;
        const listaUsuarios = await resCheck.json();
        usuarioBD = listaUsuarios.find(
          (u) => u.email && u.email.trim().toLowerCase() === emailGoogle
        );
      }

      if (modo === 'login' && pudoVerificarLista && !usuarioBD) {
        return {
          exito: false,
          noRegistrado: true,
          mensaje: `La cuenta ${emailGoogle} aún no está registrada. Por favor regístrate primero para continuar.`,
        };
      }

      if (modo === 'registro' && pudoVerificarLista && usuarioBD) {
        return {
          exito: false,
          mensaje: `El correo ${emailGoogle} ya está registrado. Por favor inicia sesión.`,
        };
      }

      // 2. Si estamos en registro, crear la cuenta directamente e iniciar sesión con su clave interna
      if (modo === 'registro') {
        const rolAdmin = esCorreoAdmin(emailGoogle);
        const resCrear = await apiFetch('/usuarios', {
          method: 'POST',
          body: JSON.stringify({
            nombre: nombreGoogle,
            email: emailGoogle,
            password: 'GoogleOAuthUser2026',
            direccion: '',
            region: 'Región Metropolitana de Santiago',
            comuna: 'Las Condes',
            telefono: '',
            esadmin: rolAdmin,
          }),
        });

        if (!resCrear.ok) {
          return {
            exito: false,
            mensaje: 'El correo ya se encuentra registrado o no se pudo completar el registro.',
          };
        }

        // Auto-login inmediato sin llamar a /auth/google para evitar el 409 Conflict
        return await iniciarSesion(emailGoogle, 'GoogleOAuthUser2026');
      }

      // 3. Si estamos en login y el usuario existe, autenticar contra /api/auth/google o su clave OAuth
      const resAuth = await apiFetch('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential }),
      });

      const dataAuth = await resAuth.json().catch(() => ({}));

      if (resAuth.ok && dataAuth.token) {
        setUsuario(dataAuth.usuario);
        setToken(dataAuth.token);
        localStorage.setItem('usuarioActivo', JSON.stringify(dataAuth.usuario));
        localStorage.setItem('token', dataAuth.token);
        return { exito: true, usuario: dataAuth.usuario, token: dataAuth.token };
      }

      // Respaldo si fue registrado mediante /usuarios con password GoogleOAuthUser2026
      const resLoginOAuth = await iniciarSesion(emailGoogle, 'GoogleOAuthUser2026');
      if (resLoginOAuth.exito) {
        return resLoginOAuth;
      }

      return {
        exito: false,
        noRegistrado: !usuarioBD,
        mensaje: `La cuenta ${emailGoogle} no está registrada. Por favor regístrate primero.`,
      };
    } catch (err) {
      console.error('Error en iniciarSesionGoogle:', err);
      return { exito: false, mensaje: 'Ocurrió un error al procesar la cuenta de Google.' };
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