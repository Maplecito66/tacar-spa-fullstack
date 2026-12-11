import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { apiFetch } from '../../service/api';

const estados = {
    PENDIENTE_REVISION: 'Pendiente de revisión',
    COTIZADA: 'Cotizada',
    PAGADA: 'Pagada',
    RECHAZADA: 'Rechazada'
};

const colores = {
    PENDIENTE_REVISION: 'warning text-dark',
    COTIZADA: 'primary',
    PAGADA: 'success',
    RECHAZADA: 'danger'
};

const formatoPrecio = (monto) => {
    if (monto == null) return 'Sin presupuesto';

    return '$' + Number(monto).toLocaleString('es-CL');
};

export default function CotizacionesAdmin() {

    const [cotizaciones, setCotizaciones] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');
    const [seleccionada, setSeleccionada] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {

        const controller = new AbortController();

        async function cargarCotizaciones() {

            try {
                const respuesta = await apiFetch('/cotizaciones', {
                    signal: controller.signal
                });

                if (!respuesta.ok) {
                    throw new Error('No se pudieron cargar las cotizaciones.');
                }

                setCotizaciones(await respuesta.json());

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCargando(false);
                }
            }
        }

        cargarCotizaciones();

        return () => controller.abort();

    }, []);

    // Buscador y filtro de estados

    const filtradas = cotizaciones.filter(c => {

        const texto = [
            c.id,
            c.nombreContacto,
            c.tipoProyecto,
            c.comuna,
            c.emailContacto
        ].join(' ').toLowerCase();

        const coincideBusqueda = texto.includes(
            busqueda.trim().toLowerCase()
        );

        const coincideEstado =
            !filtroEstado || c.estado === filtroEstado;

        return coincideBusqueda && coincideEstado;

    }).sort((a, b) => b.id - a.id);

    function actualizarCotizacion(actualizada) {

        setCotizaciones(anterior =>
            anterior.map(c =>
                c.id === actualizada.id ? actualizada : c
            )
        );

        setSeleccionada(null);
        setMensaje('Cotización actualizada correctamente.');
    }

    return (
        <div>

            <div className="mb-4">
                <h2 className="fw-bold">Gestión de cotizaciones</h2>
                <p className="text-muted">
                    Administra las solicitudes y presupuestos de clientes.
                </p>
            </div>

            {mensaje && (
                <div className="alert alert-success">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            <div className="admin-card">

                {/* Buscador y filtros */}

                <div className="row g-3 mb-4">

                    <div className="col-md-8">
                        <input
                            className="form-control"
                            placeholder="Buscar cliente, proyecto o comuna..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="col-md-4">

                        <select
                            className="form-select"
                            value={filtroEstado}
                            onChange={e => setFiltroEstado(e.target.value)}
                        >
                            <option value="">Todos los estados</option>

                            {Object.entries(estados).map(([valor, nombre]) => (
                                <option key={valor} value={valor}>
                                    {nombre}
                                </option>
                            ))}

                        </select>

                    </div>

                </div>

                <p className="small text-muted">
                    {filtradas.length} cotizaciones encontradas
                </p>

                {/* Tabla */}

                {cargando ? (
                    <p className="text-center py-4">
                        Cargando cotizaciones...
                    </p>
                ) : (

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Cliente</th>
                                <th>Proyecto</th>
                                <th>Comuna</th>
                                <th>Presupuesto</th>
                                <th>Estado</th>
                                <th>Acción</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filtradas.map(c => (

                                <tr key={c.id}>

                                    <td>#{c.id}</td>

                                    <td>
                                        {c.nombreContacto || `Usuario #${c.usuarioId ?? '—'}`}
                                    </td>

                                    <td>{c.tipoProyecto || '—'}</td>

                                    <td>{c.comuna || '—'}</td>

                                    <td>{formatoPrecio(c.montoCotizado)}</td>

                                    <td>
                                            <span className={`badge bg-${colores[c.estado] || 'secondary'}`}>
                                                {estados[c.estado] || c.estado}
                                            </span>
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn-sm admin-btn-primary"
                                            onClick={() => {
                                                setMensaje('');
                                                setSeleccionada(c);
                                            }}
                                        >
                                            Ver detalle
                                        </button>
                                    </td>

                                </tr>

                            ))}

                            {filtradas.length === 0 && (

                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center text-muted py-4"
                                    >
                                        No hay cotizaciones para mostrar.
                                    </td>
                                </tr>

                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {seleccionada && (
                <DetalleCotizacion
                    key={seleccionada.id}
                    cotizacion={seleccionada}
                    cerrar={() => setSeleccionada(null)}
                    actualizar={actualizarCotizacion}
                />
            )}

        </div>
    );
}

// Ventana de detalle y presupuesto

function DetalleCotizacion({ cotizacion, cerrar, actualizar }) {

    const [adjuntos, setAdjuntos] = useState([]);
    const [monto, setMonto] = useState(cotizacion.montoCotizado ?? '');
    const [respuesta, setRespuesta] = useState(cotizacion.respuestaAdmin || '');
    const [estado, setEstado] = useState(cotizacion.estado);
    const [guardando, setGuardando] = useState(false);
    const [cargandoAdjuntos, setCargandoAdjuntos] = useState(true);
    const [errorAdjuntos, setErrorAdjuntos] = useState('');
    const [error, setError] = useState('');

    const pagada = cotizacion.estado === 'PAGADA';

    useEffect(() => {

        const controller = new AbortController();

        async function cargarAdjuntos() {

            try {
                const res = await apiFetch(
                    `/cotizaciones/${cotizacion.id}/adjuntos`,
                    { signal: controller.signal }
                );

                if (!res.ok) {
                    throw new Error('No se pudieron cargar las fotografías.');
                }

                setAdjuntos(await res.json());

            } catch (err) {
                if (!controller.signal.aborted) {
                    setErrorAdjuntos(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCargandoAdjuntos(false);
                }
            }
        }

        cargarAdjuntos();

        return () => controller.abort();

    }, [cotizacion.id]);

    async function descargarAdjunto(adjunto) {

        try {
            setErrorAdjuntos('');

            const res = await apiFetch(
                `/cotizaciones/${cotizacion.id}/adjuntos/${adjunto.id}`
            );

            if (!res.ok) {
                throw new Error('No se pudo descargar la imagen.');
            }

            const archivo = await res.blob();
            const url = URL.createObjectURL(archivo);

            const enlace = document.createElement('a');

            enlace.href = url;
            enlace.download = adjunto.nombre;
            enlace.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

        } catch (err) {
            setErrorAdjuntos(err.message);
        }
    }

    async function guardarPresupuesto(e) {

        e.preventDefault();
        setError('');

        const valor = estado === 'COTIZADA'
            ? Number(monto)
            : null;

        if (
            estado === 'COTIZADA' &&
            (!Number.isInteger(valor) || valor <= 0 || valor > 2147483647)
        ) {
            setError('Ingresa un monto válido mayor a cero.');
            return;
        }

        setGuardando(true);

        try {

            const res = await apiFetch(
                `/cotizaciones/${cotizacion.id}/tasar`,
                {
                    method: 'PUT',
                    body: JSON.stringify({
                        montoCotizado: valor,
                        respuestaAdmin: respuesta,
                        estado: estado
                    })
                }
            );

            if (!res.ok) {
                throw new Error('No se pudo actualizar la cotización.');
            }

            actualizar(await res.json());

        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    }

    return (

        <Modal
            show
            onHide={guardando ? undefined : cerrar}
            size="lg"
            centered
            scrollable
        >

            <Modal.Header closeButton={!guardando}>
                <Modal.Title>
                    Cotización #{cotizacion.id}
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <h5 className="mb-3">Información del cliente</h5>

                <div className="row mb-3">

                    <div className="col-md-6">
                        <p><strong>Nombre:</strong> {cotizacion.nombreContacto || '—'}</p>
                        <p><strong>Correo:</strong> {cotizacion.emailContacto || '—'}</p>
                        <p><strong>Teléfono:</strong> {cotizacion.telefonoContacto || '—'}</p>
                    </div>

                    <div className="col-md-6">
                        <p><strong>Comuna:</strong> {cotizacion.comuna || '—'}</p>
                        <p><strong>Dirección:</strong> {cotizacion.direccionObra || '—'}</p>
                        <p>
                            <strong>Fecha:</strong>{' '}
                            {cotizacion.fechaSolicitud
                                ? new Date(cotizacion.fechaSolicitud).toLocaleDateString('es-CL')
                                : '—'}
                        </p>
                    </div>

                </div>

                <hr />

                <h5>Información del proyecto</h5>

                <p>
                    <strong>Tipo:</strong> {cotizacion.tipoProyecto || '—'}
                </p>

                <p>
                    <strong>Ancho:</strong> {cotizacion.anchoMetros ?? '—'} m
                    {' | '}
                    <strong>Alto:</strong> {cotizacion.altoMetros ?? '—'} m
                </p>

                <strong>Descripción del cliente:</strong>

                <p style={{ whiteSpace: 'pre-wrap' }}>
                    {cotizacion.detalleCliente || 'Sin descripción.'}
                </p>

                <hr />

                <h5>Fotografías adjuntas</h5>

                {errorAdjuntos && (
                    <div className="alert alert-danger">
                        {errorAdjuntos}
                    </div>
                )}

                {cargandoAdjuntos ? (
                    <p>Cargando fotografías...</p>
                ) : adjuntos.length === 0 ? (
                    <p className="text-muted">
                        No hay fotografías adjuntas.
                    </p>
                ) : (
                    adjuntos.map(adjunto => (

                        <div
                            key={adjunto.id}
                            className="d-flex justify-content-between align-items-center border rounded p-2 mb-2 gap-2"
                        >

                            <span className="text-break">
                                {adjunto.nombre}
                            </span>

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => descargarAdjunto(adjunto)}
                            >
                                Descargar
                            </button>

                        </div>

                    ))
                )}

                <hr />

                <h5 className="mb-3">Gestionar presupuesto</h5>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {pagada && (
                    <div className="alert alert-success">
                        Esta cotización ya está pagada y no puede modificarse.
                    </div>
                )}

                <form onSubmit={guardarPresupuesto}>

                    <fieldset disabled={pagada || guardando}>

                        <div className="mb-3">

                            <label className="form-label">
                                Estado
                            </label>

                            <select
                                className="form-select"
                                value={estado}
                                onChange={e => setEstado(e.target.value)}
                            >
                                <option value="PENDIENTE_REVISION">
                                    Pendiente de revisión
                                </option>

                                <option value="COTIZADA">
                                    Cotizada
                                </option>

                                <option value="RECHAZADA">
                                    Rechazada
                                </option>

                                {pagada && (
                                    <option value="PAGADA">Pagada</option>
                                )}

                            </select>

                        </div>

                        {(estado === 'COTIZADA' || pagada) && (

                            <div className="mb-3">

                                <label className="form-label">
                                    Presupuesto (CLP)
                                </label>

                                <input
                                    type="number"
                                    className="form-control"
                                    min="1"
                                    step="1"
                                    max="2147483647"
                                    value={monto}
                                    onChange={e => setMonto(e.target.value)}
                                    required
                                />

                            </div>

                        )}

                        <div className="mb-3">

                            <label className="form-label">
                                Respuesta del administrador
                            </label>

                            <textarea
                                className="form-control"
                                rows="4"
                                value={respuesta}
                                onChange={e => setRespuesta(e.target.value)}
                                placeholder="Observaciones, materiales, presupuesto..."
                            />

                        </div>

                        <button
                            type="submit"
                            className="btn admin-btn-primary w-100"
                        >
                            {guardando ? 'Guardando...' : 'Guardar cambios'}
                        </button>

                    </fieldset>

                </form>

            </Modal.Body>

            <Modal.Footer>

                <button
                    className="btn btn-secondary"
                    onClick={cerrar}
                    disabled={guardando}
                    dialogClassName="admin-modal"
                >
                    Cerrar
                </button>

            </Modal.Footer>

        </Modal>

    );
}