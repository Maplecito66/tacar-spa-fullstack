import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import FloatingLabel from 'react-bootstrap/FloatingLabel';
import Form from 'react-bootstrap/Form';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../service/api';
import Boton from '../../components/cliente/atoms/Boton';

const estadoInicial = {
  nombre: '',
  email: '',
  confirmarEmail: '',
  password: '',
  confirmarPassword: '',
  telefono: '',
  direccion: '',
  region: '',
  comuna: ''
};

export default function Registro() {
  const navigate = useNavigate();
  const { iniciarSesion, registrarUsuario } = useAuth();

  const [formData, setFormData] = useState(estadoInicial);
  const [errors, setErrors] = useState({});
  const [mensajeToast, setMensajeToast] = useState('');
  const [errorServidor, setErrorServidor] = useState('');
  const [obteniendoGeo, setObteniendoGeo] = useState(false);

  const [listaRegiones, setListaRegiones] = useState([]);
  const [listaComunas, setListaComunas] = useState([]);
  const [cargandoRegiones, setCargandoRegiones] = useState(true);

  const esCorreoAdminTacar = (correo) => {
    const emailNorm = (correo || '').trim().toLowerCase();
    return (
      emailNorm.endsWith('@tacar.cl') ||
      emailNorm.endsWith('@vendedor.tacar.cl') ||
      emailNorm === 'gestiondigital.tacar@gmail.com'
    );
  };

  useEffect(() => {
    const cargarRegionesBD = async () => {
      try {
        setCargandoRegiones(true);
        const res = await apiFetch('/regiones');
        if (res.ok) {
          const data = await res.json();
          setListaRegiones(data);
        }
      } catch (err) {
        console.error('Error al obtener regiones:', err);
      } finally {
        setCargandoRegiones(false);
      }
    };

    cargarRegionesBD();
  }, []);

  useEffect(() => {
    if (!formData.region) {
      setListaComunas([]);
      return;
    }

    const cargarComunasBD = async () => {
      try {
        const res = await apiFetch(`/comunas?region=${encodeURIComponent(formData.region)}`);
        if (res.ok) {
          const data = await res.json();
          setListaComunas(data);
        }
      } catch (err) {
        console.error('Error al obtener comunas:', err);
      }
    };

    cargarComunasBD();
  }, [formData.region]);

  const autodetectarUbicacion = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta la geolocalización.');
      return;
    }

    setObteniendoGeo(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setFormData((prev) => ({
          ...prev,
          region: 'Región Metropolitana de Santiago',
          comuna: 'Las Condes'
        }));
        setObteniendoGeo(false);
        setMensajeToast('📍 Ubicación seleccionada automáticamente.');
        setTimeout(() => setMensajeToast(''), 3000);
      },
      (error) => {
        console.error('Error de geolocalización:', error);
        setObteniendoGeo(false);
        alert('No se pudo acceder a tu ubicación. Selecciona tu región manualmente.');
      }
    );
  };

  const validarCampo = (name, value, currentFormData = formData) => {
    let errorText = '';

    switch (name) {
      case 'nombre': {
        const val = value.trim();
        const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]{3,}\s+[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,}$/;
        if (!val) {
          errorText = 'El nombre completo es obligatorio.';
        } else if (!regexNombre.test(val)) {
          errorText = 'Debe ingresar nombre y apellido con al menos 3 letras cada uno.';
        }
        break;
      }

      case 'email': {
        const emailVal = value.trim().toLowerCase();
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailVal) {
          errorText = 'El correo electrónico es obligatorio.';
        } else if (!regexEmail.test(emailVal)) {
          errorText = 'Ingresa un correo electrónico válido.';
        }
        break;
      }

      case 'confirmarEmail':
        if (value.trim().toLowerCase() !== currentFormData.email.trim().toLowerCase()) {
          errorText = 'Los correos electrónicos no coinciden.';
        }
        break;

      case 'password':
        if (!value) {
          errorText = 'La contraseña es obligatoria.';
        } else if (value.length < 4 || value.length > 20) {
          errorText = 'La contraseña debe tener entre 4 y 20 caracteres.';
        }
        break;

      case 'confirmarPassword':
        if (value !== currentFormData.password) {
          errorText = 'Las contraseñas no coinciden.';
        }
        break;

      case 'region':
        if (!value) errorText = 'Por favor seleccione una región.';
        break;

      case 'comuna':
        if (!value) errorText = 'Por favor seleccione una comuna.';
        break;

      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: errorText }));
    return errorText;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newFormData = { ...formData, [name]: value };

    if (name === 'region') {
      newFormData.comuna = '';
      setErrors((prev) => ({ ...prev, comuna: '' }));
    }

    setFormData(newFormData);
    validarCampo(name, value, newFormData);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setErrorServidor('');
    setMensajeToast('');

    try {
      const decoded = jwtDecode(credentialResponse.credential);
      const emailGoogle = decoded.email.toLowerCase();
      const nombreGoogle = decoded.name;

      const resCheck = await apiFetch('/usuarios');
      let usuarioExiste = false;

      if (resCheck.ok) {
        const usuariosBD = await resCheck.json();
        usuarioExiste = usuariosBD.some((u) => u.email && u.email.toLowerCase() === emailGoogle);
      }

      if (usuarioExiste) {
        setErrorServidor(
          `⚠️ El correo "${emailGoogle}" ya se encuentra registrado. Por favor, dirígete a "Iniciar sesión".`
        );
        return;
      }

      const esAdminRol = esCorreoAdminTacar(emailGoogle);

      const nuevoUsuario = {
        nombre: nombreGoogle,
        email: emailGoogle,
        password: 'GoogleOAuthUser',
        direccion: formData.direccion.trim(),
        telefono: formData.telefono.trim(),
        region: formData.region || 'Región Metropolitana de Santiago',
        comuna: formData.comuna || 'Las Condes',
        esadmin: esAdminRol
      };

      const resCrear = await apiFetch('/usuarios', {
        method: 'POST',
        body: JSON.stringify(nuevoUsuario)
      });

      if (resCrear.ok) {
        const usuarioCreado = await resCrear.json();
        const rolTexto = esAdminRol ? 'Administrador TACAR' : 'Cliente';

        await iniciarSesion(usuarioCreado.email, 'GoogleOAuthUser');
        setMensajeToast(`🎉 ¡Cuenta creada con éxito como ${rolTexto}! Redirigiendo...`);

        setTimeout(() => {
          navigate(esAdminRol ? '/admin' : '/');
        }, 1500);
      } else {
        const errData = await resCrear.json().catch(() => ({}));
        throw new Error(errData.mensaje || 'No se pudo completar el registro en la base de datos.');
      }
    } catch (err) {
      console.error('Error al procesar la cuenta de Google:', err);
      setErrorServidor(err.message || 'Ocurrió un problema al validar tu cuenta de Google.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorServidor('');
    setMensajeToast('');

    const camposObligatorios = [
      'nombre',
      'email',
      'confirmarEmail',
      'password',
      'confirmarPassword',
      'region',
      'comuna'
    ];

    let nuevosErrores = {};
    camposObligatorios.forEach((campo) => {
      const err = validarCampo(campo, formData[campo], formData);
      if (err) nuevosErrores[campo] = err;
    });

    if (Object.keys(nuevosErrores).length > 0) return;

    const emailLimpio = formData.email.trim().toLowerCase();
    const esAdministradorRol = esCorreoAdminTacar(emailLimpio);

    const resultado = await registrarUsuario({
      nombre: formData.nombre.trim(),
      email: emailLimpio,
      password: formData.password,
      direccion: formData.direccion.trim(),
      telefono: formData.telefono.trim(),
      region: formData.region,
      comuna: formData.comuna,
      esadmin: esAdministradorRol
    });

    if (resultado.exito) {
      const tipoCuenta = esAdministradorRol ? 'Administrador TACAR' : 'Cliente';
      setMensajeToast(`🎉 ¡Registro exitoso como ${tipoCuenta}! Redirigiendo...`);
      setFormData(estadoInicial);
      setTimeout(() => navigate(esAdministradorRol ? '/admin' : '/'), 1600);
    } else {
      setErrorServidor(resultado.mensaje || 'No se pudo completar el registro.');
    }
  };

  return (
    <section className="login-wrapper">
      {mensajeToast && <div className="toast-notificacion toast-exito">{mensajeToast}</div>}

      <div className="login-card-split login-card-wide">
        <div className="login-image-side">
          <img
            src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=80"
            alt="Únete a TACAR SpA"
          />
          <div className="login-image-overlay">
            <span className="hero-etiqueta mb-2">⚡ FABRICACIÓN &amp; CORTE LÁSER</span>
            <h3>¡Únete a TACAR SpA!</h3>
            <p>
              Crea tu cuenta para comprar mobiliario industrial, cotizar portones y escaleras a
              medida y recibir atención directa en tu comuna.
            </p>
          </div>
        </div>

        <div className="login-form-side login-form-side-padded">
          <h1 className="titulo-seccion form-title-centered">REGISTRO DE USUARIO</h1>

          <div className="mb-4 d-flex flex-column align-items-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErrorServidor('La autenticación con Google falló.')}
              text="signup_with"
              shape="pill"
              locale="es"
            />
            <div className="separator-text mt-3">
              <span>O CON TU CORREO</span>
            </div>
          </div>

          {errorServidor && <div className="alert-error">{errorServidor}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group mb-3">
              <FloatingLabel controlId="nombre" label="NOMBRE COMPLETO">
                <Form.Control
                  type="text"
                  name="nombre"
                  placeholder="Juan Pérez"
                  className={`form-input-dark ${errors.nombre ? 'input-error' : ''}`}
                  value={formData.nombre}
                  onChange={handleChange}
                />
              </FloatingLabel>
              {errors.nombre && (
                <span className="error-message error-message-block">{errors.nombre}</span>
              )}
            </div>

            <div className="form-group mb-3">
              <FloatingLabel controlId="email" label="CORREO ELECTRÓNICO">
                <Form.Control
                  type="email"
                  name="email"
                  placeholder="ejemplo@gmail.com"
                  className={`form-input-dark ${errors.email ? 'input-error' : ''}`}
                  value={formData.email}
                  onChange={handleChange}
                />
              </FloatingLabel>
              {errors.email && (
                <span className="error-message error-message-block">{errors.email}</span>
              )}
            </div>

            <div className="form-group mb-3">
              <FloatingLabel controlId="confirmarEmail" label="CONFIRMAR CORREO">
                <Form.Control
                  type="email"
                  name="confirmarEmail"
                  placeholder="ejemplo@gmail.com"
                  className={`form-input-dark ${errors.confirmarEmail ? 'input-error' : ''}`}
                  value={formData.confirmarEmail}
                  onChange={handleChange}
                />
              </FloatingLabel>
              {errors.confirmarEmail && (
                <span className="error-message error-message-block">{errors.confirmarEmail}</span>
              )}
            </div>

            <div className="form-row-flex mb-3">
              <div className="form-group form-group-flex">
                <FloatingLabel controlId="password" label="CONTRASEÑA">
                  <Form.Control
                    type="password"
                    name="password"
                    placeholder="****"
                    className={`form-input-dark ${errors.password ? 'input-error' : ''}`}
                    value={formData.password}
                    onChange={handleChange}
                  />
                </FloatingLabel>
                {errors.password && (
                  <span className="error-message error-message-block">{errors.password}</span>
                )}
              </div>

              <div className="form-group form-group-flex">
                <FloatingLabel controlId="confirmarPassword" label="CONFIRMAR CONTRASEÑA">
                  <Form.Control
                    type="password"
                    name="confirmarPassword"
                    placeholder="****"
                    className={`form-input-dark ${errors.confirmarPassword ? 'input-error' : ''}`}
                    value={formData.confirmarPassword}
                    onChange={handleChange}
                  />
                </FloatingLabel>
                {errors.confirmarPassword && (
                  <span className="error-message error-message-block">
                    {errors.confirmarPassword}
                  </span>
                )}
              </div>
            </div>

            <div className="form-row-flex mb-3">
              <div className="form-group form-group-flex">
                <FloatingLabel controlId="telefono" label="TELÉFONO (opcional)">
                  <Form.Control
                    type="tel"
                    name="telefono"
                    placeholder="+56932147684"
                    className="form-input-dark"
                    value={formData.telefono}
                    onChange={handleChange}
                  />
                </FloatingLabel>
              </div>

              <div className="form-group form-group-flex">
                <FloatingLabel controlId="direccion" label="DIRECCIÓN (opcional)">
                  <Form.Control
                    type="text"
                    name="direccion"
                    placeholder="Av. Principal 1234"
                    className="form-input-dark"
                    value={formData.direccion}
                    onChange={handleChange}
                  />
                </FloatingLabel>
              </div>
            </div>

            <div className="mb-2 text-end">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={autodetectarUbicacion}
                disabled={obteniendoGeo}
              >
                {obteniendoGeo ? 'Detectando...' : '📍 Autodetectar mi ubicación'}
              </button>
            </div>

            <div className="form-row-flex mb-4">
              <div className="form-group form-group-flex">
                <FloatingLabel controlId="region" label="Región">
                  <Form.Select
                    name="region"
                    className={`form-input-dark ${errors.region ? 'input-error' : ''}`}
                    value={formData.region}
                    onChange={handleChange}
                    disabled={cargandoRegiones}
                  >
                    <option value="" className="select-option-dark">
                      {cargandoRegiones ? 'Cargando regiones...' : '-- Seleccione la región --'}
                    </option>
                    {listaRegiones.map((reg) => {
                      const nombreReg =
                        typeof reg === 'string' ? reg : reg.nombreRegion || reg.nombre_region;
                      return (
                        <option key={reg.idRegion || reg.id_region || nombreReg} value={nombreReg}>
                          {nombreReg}
                        </option>
                      );
                    })}
                  </Form.Select>
                </FloatingLabel>
                {errors.region && (
                  <span className="error-message error-message-block">{errors.region}</span>
                )}
              </div>

              <div className="form-group form-group-flex">
                <FloatingLabel controlId="comuna" label="Comuna">
                  <Form.Select
                    name="comuna"
                    className={`form-input-dark ${errors.comuna ? 'input-error' : ''}`}
                    value={formData.comuna}
                    onChange={handleChange}
                    disabled={!formData.region || listaComunas.length === 0}
                  >
                    <option value="" className="select-option-dark">
                      -- Seleccione la comuna --
                    </option>
                    {listaComunas.map((com) => {
                      const nombreCom =
                        typeof com === 'string' ? com : com.nombreComuna || com.nombre_comuna;
                      return (
                        <option key={com.idComuna || com.id_comuna || nombreCom} value={nombreCom}>
                          {nombreCom}
                        </option>
                      );
                    })}
                  </Form.Select>
                </FloatingLabel>
                {errors.comuna && (
                  <span className="error-message error-message-block">{errors.comuna}</span>
                )}
              </div>
            </div>

            <div className="d-grid">
              <Boton type="submit" variante="orange">
                Crear Cuenta en TACAR SpA
              </Boton>
            </div>
          </form>

          <p className="form-footer-text">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="link-bold-primary">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}