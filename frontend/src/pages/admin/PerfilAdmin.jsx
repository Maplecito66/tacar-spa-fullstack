import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { obtenerDatos, peticionAdmin } from './adminUtils';

export default function PerfilAdmin() {

    const { usuario, cerrarSesion } = useAuth();
    const navigate = useNavigate();

    const [formulario, setFormulario] = useState({
        nombre: usuario?.nombre || '',
        telefono: usuario?.telefono || '',
        direccion: usuario?.direccion || '',
        region: usuario?.region || '',
        comuna: usuario?.comuna || '',
        password: '',
        confirmarPassword: ''
    });

    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    function cambiarCampo(e) {

        setFormulario(anterior => ({
            ...anterior,
            [e.target.name]: e.target.value
        }));
    }

    async function guardar(e) {

        e.preventDefault();

        if (guardando || !usuario?.id) return;

        setError('');

        if (!formulario.nombre.trim()) {
            setError('El nombre es obligatorio.');
            return;
        }

        if (formulario.password !== formulario.confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        if (
            formulario.password &&
            (
                formulario.password.length < 8 ||
                new TextEncoder().encode(formulario.password).length > 72
            )
        ) {
            setError(
                'La contraseña debe tener mínimo 8 caracteres y máximo 72 bytes.'
            );
            return;
        }

        if (!window.confirm(
            '¿Guardar los cambios? Deberás volver a iniciar sesión.'
        )) return;

        setGuardando(true);

        try {

            const usuarioBD = await obtenerDatos(
                `/usuarios/${usuario.id}`
            );

            if (usuarioBD.esadmin !== true) {
                throw new Error(
                    'La cuenta ya no tiene permisos administrativos.'
                );
            }

            const payload = {
                ...usuarioBD,
                nombre: formulario.nombre.trim(),
                telefono: formulario.telefono,
                direccion: formulario.direccion,
                region: formulario.region,
                comuna: formulario.comuna
            };

            if (formulario.password) {
                payload.password = formulario.password;
            } else {
                delete payload.password;
            }

            await peticionAdmin(`/usuarios/${usuario.id}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            window.alert(
                'Perfil actualizado. Inicia sesión nuevamente.'
            );

            cerrarSesion();
            navigate('/login', { replace: true });

        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    }

    const campos = [
        { nombre: 'nombre', titulo: 'Nombre completo', max: 100, requerido: true },
        { nombre: 'telefono', titulo: 'Teléfono', max: 20 },
        { nombre: 'direccion', titulo: 'Dirección', max: 200 },
        { nombre: 'region', titulo: 'Región', max: 100 },
        { nombre: 'comuna', titulo: 'Comuna', max: 100 }
    ];

    return (
        <div>

            <h2 className="fw-bold">Mi perfil</h2>
            <p className="text-muted mb-4">
                Administra los datos de tu cuenta.
            </p>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="row g-4">

                <div className="col-lg-4">

                    <div className="admin-card text-center">

                        <div className="admin-avatar mx-auto mb-3">
                            {usuario?.nombre?.charAt(0).toUpperCase() || 'A'}
                        </div>

                        <h5 className="fw-bold">
                            {usuario?.nombre}
                        </h5>

                        <p className="text-muted text-break">
                            {usuario?.email}
                        </p>

                        <span className="badge bg-dark">
                            Administrador
                        </span>

                        <hr />

                        <p className="small text-muted mb-0">
                            TACAR SpA — Gestión empresarial
                        </p>

                    </div>

                </div>

                <div className="col-lg-8">

                    <div className="admin-card">

                        <h5 className="fw-semibold mb-4">
                            Información personal
                        </h5>

                        <form onSubmit={guardar}>

                            <fieldset disabled={guardando}>

                                <div className="row g-3">

                                    {campos.map(c => (
                                        <div
                                            className="col-md-6"
                                            key={c.nombre}
                                        >

                                            <label
                                                className="form-label"
                                                htmlFor={`perfil-${c.nombre}`}
                                            >
                                                {c.titulo}
                                            </label>

                                            <input
                                                id={`perfil-${c.nombre}`}
                                                className="form-control"
                                                name={c.nombre}
                                                value={formulario[c.nombre]}
                                                maxLength={c.max}
                                                required={c.requerido}
                                                onChange={cambiarCampo}
                                            />

                                        </div>
                                    ))}

                                    <div className="col-md-6">

                                        <label className="form-label">
                                            Correo electrónico
                                        </label>

                                        <input
                                            type="email"
                                            className="form-control"
                                            value={usuario?.email || ''}
                                            readOnly
                                        />

                                    </div>

                                </div>

                                <hr className="my-4" />

                                <h5 className="fw-semibold">
                                    Cambiar contraseña
                                </h5>

                                <p className="small text-muted">
                                    Deja estos campos vacíos si deseas
                                    conservar tu contraseña actual.
                                </p>

                                <div className="row g-3">

                                    <div className="col-md-6">

                                        <label className="form-label">
                                            Nueva contraseña
                                        </label>

                                        <input
                                            type="password"
                                            name="password"
                                            autoComplete="new-password"
                                            className="form-control"
                                            value={formulario.password}
                                            minLength="8"
                                            maxLength="72"
                                            onChange={cambiarCampo}
                                        />

                                    </div>

                                    <div className="col-md-6">

                                        <label className="form-label">
                                            Confirmar contraseña
                                        </label>

                                        <input
                                            type="password"
                                            name="confirmarPassword"
                                            autoComplete="new-password"
                                            className="form-control"
                                            value={formulario.confirmarPassword}
                                            onChange={cambiarCampo}
                                        />

                                    </div>

                                </div>

                                <button
                                    className="btn admin-btn-primary mt-4"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : 'Guardar cambios'}
                                </button>

                            </fieldset>

                        </form>

                    </div>

                </div>

            </div>

        </div>
    );
}