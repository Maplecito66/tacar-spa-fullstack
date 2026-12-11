import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
    useDatosAdmin,
    peticionAdmin,
    formatoPrecio
} from './adminUtils';

const endpoints = ['/admin/servicios', '/categorias'];

const formularioInicial = {
    nombre: '',
    descripcion: '',
    precioBase: '',
    unidadCobro: 'Unidad',
    esCotizable: true,
    imagen: '',
    categoriaId: ''
};

export default function ServiciosAdmin() {

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [servicios = [], categorias = []] = datos;

    const [busqueda, setBusqueda] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [formulario, setFormulario] = useState(formularioInicial);
    const [editandoId, setEditandoId] = useState(null);
    const [mostrar, setMostrar] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [errorOperacion, setErrorOperacion] = useState('');

    function cambiarCampo(e) {

        const { name, value, type, checked } = e.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    function abrirFormulario(servicio = null) {

        setMensaje('');
        setErrorOperacion('');

        if (servicio) {
            setEditandoId(servicio.id);

            setFormulario({
                nombre: servicio.nombre || '',
                descripcion: servicio.descripcion || '',
                precioBase: servicio.precioBase ?? '',
                unidadCobro: servicio.unidadCobro || '',
                esCotizable: servicio.esCotizable === true,
                imagen: servicio.imagen || '',
                categoriaId: String(
                    servicio.categoria?.idCategoria || ''
                )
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

        const precio = Number(formulario.precioBase);

        if (
            !formulario.nombre.trim() ||
            !formulario.unidadCobro.trim() ||
            !formulario.categoriaId ||
            formulario.precioBase === '' ||
            !Number.isInteger(precio) ||
            precio < 0 ||
            precio > 2147483647
        ) {
            setErrorOperacion('Revisa los datos del formulario.');
            return;
        }

        if (!formulario.esCotizable && precio === 0) {
            setErrorOperacion(
                'Un servicio de compra directa necesita un precio mayor a cero.'
            );
            return;
        }

        setGuardando(true);
        setErrorOperacion('');

        try {

            const payload = {
                nombre: formulario.nombre.trim(),
                descripcion: formulario.descripcion.trim(),
                precioBase: precio,
                unidadCobro: formulario.unidadCobro.trim(),
                esCotizable: formulario.esCotizable,
                imagen: formulario.imagen.trim(),
                categoria: {
                    idCategoria: Number(formulario.categoriaId)
                }
            };

            const endpoint = editandoId
                ? `/servicios/${editandoId}`
                : '/servicios';

            await peticionAdmin(endpoint, {
                method: editandoId ? 'PUT' : 'POST',
                body: JSON.stringify(payload)
            });

            setMostrar(false);

            setMensaje(editandoId
                ? 'Servicio actualizado correctamente.'
                : 'Servicio creado correctamente.'
            );

            recargar();

        } catch (err) {
            setErrorOperacion(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(servicio) {

        if (guardando) return;

        if (!window.confirm(
            `¿Eliminar el servicio "${servicio.nombre}"?`
        )) return;

        setGuardando(true);
        setErrorOperacion('');
        setMensaje('');

        try {
            await peticionAdmin(`/servicios/${servicio.id}`, {
                method: 'DELETE'
            });

            setMensaje('Servicio eliminado correctamente.');
            recargar();

        } catch {
            setErrorOperacion(
                'No se pudo eliminar. Comprueba si el servicio está asociado a órdenes o cotizaciones.'
            );
        } finally {
            setGuardando(false);
        }
    }

    const filtrados = servicios.filter(s =>
        s.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
        (
            !filtroCategoria ||
            String(s.categoria?.idCategoria) === filtroCategoria
        )
    );

    return (
        <div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <h2 className="fw-bold">Gestión de servicios</h2>
                    <p className="text-muted mb-0">
                        Administra el catálogo de herrería.
                    </p>
                </div>

                <button
                    className="btn admin-btn-primary"
                    disabled={guardando || cargando}
                    onClick={() => abrirFormulario()}
                >
                    + Nuevo servicio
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

            <div className="admin-card">

                <div className="row g-3 mb-4">

                    <div className="col-md-8">
                        <input
                            className="form-control"
                            placeholder="Buscar servicio..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="col-md-4">
                        <select
                            className="form-select"
                            value={filtroCategoria}
                            onChange={e => setFiltroCategoria(e.target.value)}
                        >
                            <option value="">Todas las categorías</option>

                            {categorias.map(c => (
                                <option
                                    key={c.idCategoria}
                                    value={c.idCategoria}
                                >
                                    {c.nombreCategoria}
                                </option>
                            ))}

                        </select>
                    </div>

                </div>

                {cargando ? (
                    <p>Cargando servicios...</p>
                ) : (

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Servicio</th>
                                <th>Categoría</th>
                                <th>Precio base</th>
                                <th>Unidad</th>
                                <th>Modalidad</th>
                                <th>Acciones</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filtrados.map(s => (
                                <tr key={s.id}>

                                    <td>#{s.id}</td>

                                    <td>
                                        <div className="d-flex align-items-center gap-3">

                                            <div className="admin-servicio-imagen">

                                                {s.imagen && (
                                                    <img
                                                        src={s.imagen}
                                                        alt={s.nombre}
                                                        loading="lazy"
                                                        onError={e => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                )}

                                            </div>

                                            <div>
                                                <div className="fw-semibold">
                                                    {s.nombre}
                                                </div>

                                                <small className="text-muted">
                                                    {s.unidadCobro}
                                                </small>
                                            </div>

                                        </div>
                                    </td>

                                    <td>{s.categoria?.nombreCategoria}</td>
                                    <td>
                                        {s.esCotizable ? (
                                            <div>
                                        <span className="fw-semibold">
                                            Por cotizar
                                        </span>

                                                {s.precioBase > 0 && (
                                                    <div className="small text-muted">
                                                        Ref. {formatoPrecio(s.precioBase)}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            formatoPrecio(s.precioBase)
                                        )}
                                    </td>
                                    <td>{s.unidadCobro}</td>

                                    <td>
                                            <span className={`badge bg-${
                                                s.esCotizable
                                                    ? 'warning text-dark'
                                                    : 'success'
                                            }`}>
                                                {s.esCotizable
                                                    ? 'Cotizable'
                                                    : 'Compra directa'}
                                            </span>
                                    </td>

                                    <td>
                                        <div className="d-flex gap-2">

                                            <button
                                                className="btn btn-outline-secondary btn-sm"
                                                disabled={guardando}
                                                onClick={() => abrirFormulario(s)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                disabled={guardando}
                                                onClick={() => eliminar(s)}
                                            >
                                                Eliminar
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        No hay servicios para mostrar.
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
                        {editandoId ? 'Editar servicio' : 'Nuevo servicio'}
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

                            <div className="mb-3">
                                <label className="form-label">Nombre</label>
                                <input
                                    className="form-control"
                                    name="nombre"
                                    value={formulario.nombre}
                                    onChange={cambiarCampo}
                                    maxLength="120"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Descripción</label>
                                <textarea
                                    className="form-control"
                                    name="descripcion"
                                    rows="3"
                                    value={formulario.descripcion}
                                    onChange={cambiarCampo}
                                />
                            </div>

                            <div className="row g-3 mb-3">

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Precio base (CLP)
                                    </label>

                                    <input
                                        className="form-control"
                                        type="number"
                                        name="precioBase"
                                        min="0"
                                        max="2147483647"
                                        step="1"
                                        value={formulario.precioBase}
                                        onChange={cambiarCampo}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Unidad de cobro
                                    </label>

                                    <input
                                        className="form-control"
                                        name="unidadCobro"
                                        placeholder="Unidad, m², metro lineal..."
                                        maxLength="50"
                                        value={formulario.unidadCobro}
                                        onChange={cambiarCampo}
                                        required
                                    />
                                </div>

                            </div>

                            <div className="mb-3">
                                <label className="form-label">Categoría</label>

                                <select
                                    className="form-select"
                                    name="categoriaId"
                                    value={formulario.categoriaId}
                                    onChange={cambiarCampo}
                                    required
                                >
                                    <option value="">Seleccionar categoría</option>

                                    {categorias.map(c => (
                                        <option
                                            key={c.idCategoria}
                                            value={c.idCategoria}
                                        >
                                            {c.nombreCategoria}
                                        </option>
                                    ))}

                                </select>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    URL o ruta de imagen
                                </label>

                                <input
                                    className="form-control"
                                    name="imagen"
                                    maxLength="255"
                                    value={formulario.imagen}
                                    onChange={cambiarCampo}
                                    placeholder="https://..."
                                />

                                <small className="text-muted">
                                    Al editar, dejar vacío conserva la imagen actual.
                                </small>
                            </div>

                            <div className="form-check">

                                <input
                                    id="esCotizable"
                                    type="checkbox"
                                    className="form-check-input"
                                    name="esCotizable"
                                    checked={formulario.esCotizable}
                                    onChange={cambiarCampo}
                                />

                                <label
                                    className="form-check-label"
                                    htmlFor="esCotizable"
                                >
                                    Requiere cotización personalizada
                                </label>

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
                            {guardando ? 'Guardando...' : 'Guardar servicio'}
                        </button>

                    </Modal.Footer>

                </form>

            </Modal>

        </div>
    );
}