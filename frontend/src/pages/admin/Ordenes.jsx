import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
    useDatosAdmin,
    obtenerDatos,
    peticionAdmin,
    formatoPrecio,
    formatoFecha,
    formatoEstado
} from './adminUtils';

const endpoints = ['/ordenes', '/ordenes/estados'];

const colores = {
    PENDIENTE_PAGO: 'warning text-dark',
    PAGADO: 'success',
    EN_FABRICACION: 'primary',
    LISTO_ENTREGA: 'info text-dark',
    ENTREGADO: 'success',
    CANCELADO: 'danger',
    PAGO_RECHAZADO: 'danger'
};

// Estados que puede gestionar el administrador.
// El pago debe ser confirmado por el sistema de pagos.

const transiciones = {
    PENDIENTE_PAGO: ['CANCELADO'],
    PAGO_RECHAZADO: ['CANCELADO'],
    PAGADO: ['EN_FABRICACION'],
    EN_FABRICACION: ['LISTO_ENTREGA'],
    LISTO_ENTREGA: ['ENTREGADO']
};

export default function Ordenes() {

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [ordenes = [], estados = []] = datos;

    const [busqueda, setBusqueda] = useState('');
    const [filtro, setFiltro] = useState('');
    const [seleccionada, setSeleccionada] = useState(null);
    const [detalles, setDetalles] = useState([]);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [nuevoEstado, setNuevoEstado] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [errorOperacion, setErrorOperacion] = useState('');

    const filtradas = ordenes.filter(o => {
        const texto = [
            o.id,
            o.usuario?.nombre,
            o.usuario?.email
        ].join(' ').toLowerCase();

        return texto.includes(busqueda.toLowerCase()) &&
            (!filtro || o.estadoOrden?.nombreEstado === filtro);

    }).sort((a, b) => b.id - a.id);

    async function verDetalles(orden) {

        setSeleccionada(orden);
        setDetalles([]);
        setNuevoEstado('');
        setErrorOperacion('');
        setMensaje('');
        setCargandoDetalle(true);

        try {
            const data = await obtenerDatos(
                `/detalle-ordenes/orden/${orden.id}`
            );

            setDetalles(data);

        } catch (err) {
            setErrorOperacion(err.message);
        } finally {
            setCargandoDetalle(false);
        }
    }

    async function cambiarEstado() {

        const estado = estados.find(
            e => String(e.idEstado) === nuevoEstado
        );

        if (!estado || !seleccionada || guardando) return;

        const permitidos =
            transiciones[seleccionada.estadoOrden?.nombreEstado] || [];

        if (!permitidos.includes(estado.nombreEstado)) return;

        if (!window.confirm(
            `¿Cambiar la orden #${seleccionada.id} a ${formatoEstado(estado.nombreEstado)}?`
        )) return;

        setGuardando(true);
        setErrorOperacion('');

        try {
            // Recuperar los datos actuales antes de actualizar.

            const ordenActual = await obtenerDatos(
                `/ordenes/${seleccionada.id}`
            );

            if (
                ordenActual.estadoOrden?.idEstado !==
                seleccionada.estadoOrden?.idEstado
            ) {
                throw new Error(
                    'La orden cambió. Cierra y vuelve a consultar.'
                );
            }

            const detallesActuales = await obtenerDatos(
                `/detalle-ordenes/orden/${seleccionada.id}`
            );

            // Conservar el cliente, total y detalles originales.

            const payload = {
                ...ordenActual,
                detalles: detallesActuales,
                estadoOrden: estado
            };

            await peticionAdmin(
                `/ordenes/${seleccionada.id}`,
                {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                }
            );

            setMensaje('Estado actualizado correctamente.');
            setSeleccionada(null);
            recargar();

        } catch (err) {
            setErrorOperacion(err.message);
        } finally {
            setGuardando(false);
        }
    }

    const opciones = estados.filter(e =>
        (transiciones[
            seleccionada?.estadoOrden?.nombreEstado
            ] || []).includes(e.nombreEstado)
    );

    return (
        <div>

            <h2 className="fw-bold">Gestión de órdenes</h2>
            <p className="text-muted mb-4">
                Consulta las compras y su estado de fabricación.
            </p>

            {mensaje && (
                <div className="alert alert-success">{mensaje}</div>
            )}

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="admin-card">

                <div className="row g-3 mb-4">

                    <div className="col-md-8">
                        <input
                            className="form-control"
                            placeholder="Buscar número de orden o cliente..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="col-md-4">
                        <select
                            className="form-select"
                            value={filtro}
                            onChange={e => setFiltro(e.target.value)}
                        >
                            <option value="">Todos los estados</option>

                            {estados.map(e => (
                                <option
                                    key={e.idEstado}
                                    value={e.nombreEstado}
                                >
                                    {formatoEstado(e.nombreEstado)}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>

                {cargando ? (
                    <p>Cargando órdenes...</p>
                ) : (
                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Cliente</th>
                                <th>Fecha</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acción</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filtradas.map(o => (
                                <tr key={o.id}>

                                    <td>#{o.id}</td>
                                    <td>{o.usuario?.nombre || '—'}</td>
                                    <td>{formatoFecha(o.fecha)}</td>
                                    <td>{formatoPrecio(o.total)}</td>

                                    <td>
                                            <span className={`badge bg-${
                                                colores[o.estadoOrden?.nombreEstado]
                                                || 'secondary'
                                            }`}>
                                                {formatoEstado(
                                                    o.estadoOrden?.nombreEstado
                                                )}
                                            </span>
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn-sm admin-btn-primary"
                                            onClick={() => verDetalles(o)}
                                        >
                                            Ver detalle
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {filtradas.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-4">
                                        No hay órdenes registradas.
                                    </td>
                                </tr>
                            )}

                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            {seleccionada && (
                <Modal
                    show
                    size="lg"
                    centered
                    scrollable
                    dialogClassName="admin-modal"
                    onHide={() => {
                        if (!guardando && !cargandoDetalle) {
                            setSeleccionada(null);
                        }
                    }}
                >

                    <Modal.Header closeButton={!guardando && !cargandoDetalle}>
                        <Modal.Title>Orden #{seleccionada.id}</Modal.Title>
                    </Modal.Header>

                    <Modal.Body>

                        {errorOperacion && (
                            <div className="alert alert-danger">
                                {errorOperacion}
                            </div>
                        )}

                        <p>
                            <strong>Cliente:</strong>{' '}
                            {seleccionada.usuario?.nombre}
                        </p>

                        <p>
                            <strong>Correo:</strong>{' '}
                            {seleccionada.usuario?.email}
                        </p>

                        <p>
                            <strong>Dirección:</strong>{' '}
                            {seleccionada.direccionEntrega || '—'}
                        </p>

                        <p>
                            <strong>Estado actual:</strong>{' '}
                            {formatoEstado(
                                seleccionada.estadoOrden?.nombreEstado
                            )}
                        </p>

                        <hr />

                        <h5>Servicios adquiridos</h5>

                        {cargandoDetalle ? (
                            <p>Cargando detalles...</p>
                        ) : (
                            <div className="table-responsive">

                                <table className="table">
                                    <thead>
                                    <tr>
                                        <th>Servicio</th>
                                        <th>Cantidad</th>
                                        <th>Precio</th>
                                        <th>Subtotal</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {detalles.map(d => (
                                        <tr key={d.id}>
                                            <td>{d.servicio?.nombre}</td>
                                            <td>{d.cantidad}</td>
                                            <td>
                                                {formatoPrecio(d.precioUnitario)}
                                            </td>
                                            <td>
                                                {formatoPrecio(
                                                    d.precioUnitario * d.cantidad
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>

                                {detalles.length === 0 && (
                                    <p className="text-muted">Sin detalles.</p>
                                )}

                            </div>
                        )}

                        <h5 className="text-end">
                            Total: {formatoPrecio(seleccionada.total)}
                        </h5>

                        <hr />

                        <h5>Actualizar estado</h5>

                        <select
                            className="form-select mb-3"
                            value={nuevoEstado}
                            disabled={guardando || cargandoDetalle}
                            onChange={e => setNuevoEstado(e.target.value)}
                        >
                            <option value="">Seleccionar estado</option>

                            {opciones.map(e => (
                                <option
                                    key={e.idEstado}
                                    value={e.idEstado}
                                >
                                    {formatoEstado(e.nombreEstado)}
                                </option>
                            ))}

                        </select>

                        {opciones.length === 0 && (
                            <p className="text-muted">
                                No hay cambios de estado disponibles.
                            </p>
                        )}

                        <button
                            className="btn admin-btn-primary"
                            disabled={
                                !nuevoEstado ||
                                guardando ||
                                cargandoDetalle ||
                                opciones.length === 0
                            }
                            onClick={cambiarEstado}
                        >
                            {guardando ? 'Guardando...' : 'Actualizar estado'}
                        </button>

                    </Modal.Body>

                </Modal>
            )}

        </div>
    );
}