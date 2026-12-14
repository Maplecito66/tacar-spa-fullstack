import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import {
    useDatosAdmin,
    peticionAdmin
} from './adminUtils';

const endpoints = ['/usuarios'];
const endpointsGeo = ['/regiones', '/comunas'];

const formularioInicial = {
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    direccion: '',
    region: '',
    comuna: '',
    esadmin: false
};

export default function UsuariosAdmin() {

    const { usuario: usuarioActual } = useAuth();

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [usuarios = []] = datos;
    const {
        datos: datosGeo,
        cargando: cargandoGeo,
        error: errorGeo
    } = useDatosAdmin(endpointsGeo);

    const [regiones = [], comunas = []] = datosGeo;

    const [busqueda, setBusqueda] = useState('');
    const [filtroRol, setFiltroRol] = useState('');
    const [formulario, setFormulario] = useState(formularioInicial);
    const [editandoId, setEditandoId] = useState(null);
    const [mostrar, setMostrar] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [errorOperacion, setErrorOperacion] = useState('');

    const comunasFiltradas = comunas.filter(
        comuna => comuna.region?.nombreRegion === formulario.region
    );

    function cambiarCampo(e) {
        const { name, value } = e.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: value,
            ...(name === 'region' ? { comuna: '' } : {})
        }));
    }

    function abrirFormulario(usuario = null) {

        setMensaje('');
        setErrorOperacion('');

        if (usuario) {

            if (usuario.esadmin || usuario.id === usuarioActual?.id) {
                return;
            }

            setEditandoId(usuario.id);

            setFormulario({
                nombre: usuario.nombre || '',
                email: usuario.email || '',
                password: '',
                telefono: usuario.telefono || '',
                direccion: usuario.direccion || '',
                region: usuario.region || '',
                comuna: usuario.comuna || '',
                esadmin: false
            });

        } else {
            setEditandoId(null);
            setFormulario(formularioInicial);
        }

        setMostrar(true);
    }

    async function guardar(e) {

        e.preventDefault();

        if (guardando) return;

        setMensaje('');
        setErrorOperacion('');

        const email = formulario.email.trim().toLowerCase();

        if (!formulario.nombre.trim() || !email) {
            setErrorOperacion('Completa los datos obligatorios.');
            return;
        }

        if (!editandoId && email.endsWith('@profesor.duoc.cl')) {
            setErrorOperacion(
                'Este módulo solamente permite registrar clientes.'
            );
            return;
        }

        const repetido = usuarios.some(u =>
            u.email.toLowerCase() === email &&
            u.id !== editandoId
        );

        if (repetido) {
            setErrorOperacion('El correo ya está registrado.');
            return;
        }

        if (!editandoId && !formulario.password) {
            setErrorOperacion('Debes ingresar una contraseña.');
            return;
        }

        if (
            formulario.password &&
            (
                formulario.password.length < 8 ||
                new TextEncoder().encode(formulario.password).length > 72
            )
        ) {
            setErrorOperacion(
                'La contraseña debe tener al menos 8 caracteres y máximo 72 bytes.'
            );
            return;
        }

        setGuardando(true);

        try {

            const payload = {
                ...formulario,
                nombre: formulario.nombre.trim(),
                email,
                esadmin: false
            };

            if (!payload.password) {
                delete payload.password;
            }

            await peticionAdmin(
                editandoId ? `/usuarios/${editandoId}` : '/usuarios',
                {
                    method: editandoId ? 'PUT' : 'POST',
                    body: JSON.stringify(payload)
                }
            );

            setMostrar(false);
            setFormulario(formularioInicial);

            setMensaje(editandoId
                ? 'Usuario actualizado correctamente.'
                : 'Cliente creado correctamente.'
            );

            recargar();

        } catch (err) {
            setErrorOperacion(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(usuario) {

        if (
            guardando ||
            usuario.esadmin ||
            usuario.id === usuarioActual?.id
        ) return;

        if (!window.confirm(
            `¿Eliminar permanentemente a "${usuario.nombre}"?`
        )) return;

        setGuardando(true);
        setErrorOperacion('');
        setMensaje('');

        try {

            await peticionAdmin(`/usuarios/${usuario.id}`, {
                method: 'DELETE'
            });

            setMensaje('Usuario eliminado correctamente.');
            recargar();

        } catch {
            setErrorOperacion(
                'No se pudo eliminar el usuario. Puede tener registros asociados.'
            );
        } finally {
            setGuardando(false);
        }
    }

    const filtrados = usuarios.filter(u => {

        const texto = [
            u.nombre,
            u.email,
            u.telefono,
            u.comuna
        ].join(' ').toLowerCase();

        const rol = u.esadmin ? 'ADMIN' : 'CLIENTE';

        return texto.includes(busqueda.toLowerCase()) &&
            (!filtroRol || filtroRol === rol);
    });

    const campos = [
        { name: 'nombre', label: 'Nombre completo', max: 100, obligatorio: true },
        { name: 'email', label: 'Correo electrónico', max: 100, obligatorio: true },
        { name: 'telefono', label: 'Teléfono', max: 20 },
        { name: 'direccion', label: 'Dirección', max: 200 }
    ];

    return (
        <div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <h2 className="fw-bold">Gestión de usuarios</h2>
                    <p className="text-muted mb-0">
                        Consulta y administra las cuentas registradas.
                    </p>
                </div>

                <button
                    className="btn admin-btn-primary"
                    disabled={guardando || cargando}
                    onClick={() => abrirFormulario()}
                >
                    + Nuevo cliente
                </button>

            </div>

            {mensaje && (
                <div className="alert alert-success">{mensaje}</div>
            )}

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {errorOperacion && !mostrar && (
                <div className="alert alert-danger">{errorOperacion}</div>
            )}

            <div className="row g-3 mb-4">

                <div className="col-md-4">
                    <div className="admin-card">
                        <small className="text-muted">Total de usuarios</small>
                        <div className="admin-metrica">
                            {usuarios.length}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="admin-card">
                        <small className="text-muted">Administradores</small>
                        <div className="admin-metrica">
                            {usuarios.filter(u => u.esadmin).length}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="admin-card">
                        <small className="text-muted">Clientes</small>
                        <div className="admin-metrica">
                            {usuarios.filter(u => !u.esadmin).length}
                        </div>
                    </div>
                </div>

            </div>

            <div className="admin-card">

                <div className="row g-3 mb-4">

                    <div className="col-md-8">
                        <input
                            className="form-control"
                            placeholder="Buscar usuario..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="col-md-4">
                        <select
                            className="form-select"
                            value={filtroRol}
                            onChange={e => setFiltroRol(e.target.value)}
                        >
                            <option value="">Todos los roles</option>
                            <option value="ADMIN">Administradores</option>
                            <option value="CLIENTE">Clientes</option>
                        </select>
                    </div>

                </div>

                {cargando ? (
                    <p>Cargando usuarios...</p>
                ) : (

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Teléfono</th>
                                <th>Comuna</th>
                                <th>Rol</th>
                                <th>Acciones</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filtrados.map(u => (
                                <tr key={u.id}>

                                    <td>#{u.id}</td>
                                    <td className="fw-semibold">{u.nombre}</td>
                                    <td>{u.email}</td>
                                    <td>{u.telefono || '—'}</td>
                                    <td>{u.comuna || '—'}</td>

                                    <td>
                                            <span className={`badge bg-${
                                                u.esadmin ? 'dark' : 'secondary'
                                            }`}>
                                                {u.esadmin
                                                    ? 'Administrador'
                                                    : 'Cliente'}
                                            </span>
                                    </td>

                                    <td>

                                        {u.esadmin || u.id === usuarioActual?.id ? (
                                            <small className="text-muted">
                                                Cuenta protegida
                                            </small>
                                        ) : (

                                            <div className="d-flex gap-2">

                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    disabled={guardando}
                                                    onClick={() => abrirFormulario(u)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    disabled={guardando}
                                                    onClick={() => eliminar(u)}
                                                >
                                                    Eliminar
                                                </button>

                                            </div>

                                        )}

                                    </td>

                                </tr>
                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        No hay usuarios para mostrar.
                                    </td>
                                </tr>
                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            <Modal
                show={mostrar}
                centered
                size="lg"
                dialogClassName="admin-modal"
                onHide={() => {
                    if (!guardando) setMostrar(false);
                }}
            >

                <Modal.Header closeButton={!guardando}>
                    <Modal.Title>
                        {editandoId ? 'Editar cliente' : 'Nuevo cliente'}
                    </Modal.Title>
                </Modal.Header>

                <form onSubmit={guardar}>

                    <Modal.Body>

                        {errorOperacion && (
                            <div className="alert alert-danger">
                                {errorOperacion}
                            </div>
                        )}

                        <fieldset disabled={guardando}>

                            <div className="row g-3">

                                {campos.map(c => (
                                    <div className="col-md-6" key={c.name}>

                                        <label
                                            className="form-label"
                                            htmlFor={`usuario-${c.name}`}
                                        >
                                            {c.label}
                                        </label>

                                        <input
                                            id={`usuario-${c.name}`}
                                            name={c.name}
                                            type={c.name === 'email' ? 'email' : 'text'}
                                            className="form-control"
                                            value={formulario[c.name]}
                                            maxLength={c.max}
                                            required={c.obligatorio}
                                            readOnly={
                                                c.name === 'email' && !!editandoId
                                            }
                                            onChange={cambiarCampo}
                                        />

                                    </div>
                                ))}

                                {errorGeo && (
                                    <div className="col-12">
                                        <div className="alert alert-danger mb-0">
                                            No se pudieron cargar las regiones y comunas.
                                        </div>
                                    </div>
                                )}

                                <div className="col-md-6">
                                    <label className="form-label" htmlFor="usuario-region">
                                        Región
                                    </label>
                                    <select
                                        id="usuario-region"
                                        name="region"
                                        className="form-select"
                                        value={formulario.region}
                                        onChange={cambiarCampo}
                                        disabled={cargandoGeo || !!errorGeo}
                                    >
                                        <option value="">
                                            {cargandoGeo ? 'Cargando regiones...' : 'Seleccione una región'}
                                        </option>
                                        {regiones.map(region => (
                                            <option key={region.idRegion} value={region.nombreRegion}>
                                                {region.nombreRegion}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" htmlFor="usuario-comuna">
                                        Comuna
                                    </label>
                                    <select
                                        id="usuario-comuna"
                                        name="comuna"
                                        className="form-select"
                                        value={formulario.comuna}
                                        onChange={cambiarCampo}
                                        disabled={!formulario.region || cargandoGeo || !!errorGeo || comunasFiltradas.length === 0}
                                    >
                                        <option value="">Seleccione una comuna</option>
                                        {comunasFiltradas.map(comuna => (
                                            <option key={comuna.idComuna} value={comuna.nombreComuna}>
                                                {comuna.nombreComuna}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-12">

                                    <label className="form-label">
                                        {editandoId
                                            ? 'Nueva contraseña (opcional)'
                                            : 'Contraseña inicial'}
                                    </label>

                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        className="form-control"
                                        name="password"
                                        value={formulario.password}
                                        onChange={cambiarCampo}
                                        minLength="8"
                                        maxLength="72"
                                        required={!editandoId}
                                    />

                                    <small className="text-muted">
                                        Mínimo 8 caracteres.
                                        {editandoId &&
                                            ' Deja vacío para conservar la contraseña anterior.'}
                                    </small>

                                </div>

                            </div>

                        </fieldset>

                    </Modal.Body>

                    <Modal.Footer>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={guardando}
                            onClick={() => setMostrar(false)}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="btn admin-btn-primary"
                            disabled={guardando}
                        >
                            {guardando ? 'Guardando...' : 'Guardar cliente'}
                        </button>

                    </Modal.Footer>

                </form>

            </Modal>

        </div>
    );
}
