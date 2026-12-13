import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';

import AuditoriaAdmin from './AuditoriaAdmin';

import AdminIcon from '../../components/admin/AdminIcon';
import { apiFetch } from '../../service/api';
import {
    useDatosAdmin,
    obtenerDatos,
    formatoPrecio,
    formatoFecha,
    formatoEstado
} from './adminUtils';

const pestanas = [
    {
        id: 'auditoria',
        nombre: 'Auditoría',
        icono: 'reportes'
    },
    {
        id: 'ventas',
        nombre: 'Ventas',
        icono: 'dinero'
    },
    {
        id: 'cotizaciones',
        nombre: 'Cotizaciones',
        icono: 'cotizaciones'
    },
    {
        id: 'ordenes',
        nombre: 'Órdenes',
        icono: 'ordenes'
    }
];

const endpointsOrdenes = ['/ordenes'];

const endpointsCotizaciones = ['/cotizaciones'];

const estadosPagados = [
    'PAGADO',
    'EN_FABRICACION',
    'LISTO_ENTREGA',
    'ENTREGADO'
];

const coloresEstado = {
    PENDIENTE_REVISION: 'warning',
    PENDIENTE_PAGO: 'warning',
    COTIZADA: 'primary',
    PAGADA: 'success',
    PAGADO: 'success',
    EN_FABRICACION: 'primary',
    LISTO_ENTREGA: 'info',
    ENTREGADO: 'success',
    RECHAZADA: 'danger',
    CANCELADO: 'danger',
    PAGO_RECHAZADO: 'danger'
};

// Tarjeta reutilizable para los reportes

function Indicador({ titulo, valor, icono }) {

    return (
        <div className="admin-card">

            <div className="d-flex justify-content-between align-items-center">

                <small className="text-muted">
                    {titulo}
                </small>

                <div className="admin-indicador-icono">
                    <AdminIcon nombre={icono} />
                </div>

            </div>

            <div className="admin-metrica mt-3">
                {valor}
            </div>

        </div>
    );
}

// Detalle de solo lectura: no modifica órdenes ni cotizaciones.
function DetalleRegistro({ registro, esCotizacion, esVenta, cerrar }) {
    const [detalles, setDetalles] = useState([]);
    const [cargandoDetalle, setCargandoDetalle] = useState(!esCotizacion);
    const [errorDetalle, setErrorDetalle] = useState('');

    useEffect(() => {
        if (esCotizacion) return;

        let activo = true;
        const controller = new AbortController();

        async function cargarDetalle() {
            try {
                const data = await obtenerDatos(
                    `/detalle-ordenes/orden/${registro.id}`,
                    { signal: controller.signal }
                );
                if (activo) {
                    if (!Array.isArray(data)) {
                        throw new Error('Respuesta de detalle inválida.');
                    }
                    setDetalles(data);
                }
            } catch (err) {
                if (activo) setErrorDetalle(err.message || 'No se pudo cargar el detalle.');
            } finally {
                if (activo) setCargandoDetalle(false);
            }
        }

        cargarDetalle();
        return () => {
            activo = false;
            controller.abort();
        };
    }, [registro.id, esCotizacion]);

    const titulo = esCotizacion ? 'Cotización' : esVenta ? 'Venta / Orden' : 'Orden';
    const estado = esCotizacion ? registro.estado : registro.estadoOrden?.nombreEstado;
    const monto = esCotizacion ? registro.montoCotizado : registro.total;
    const mostrar = valor => valor == null || valor === '' ? '—' : valor;
    const medida = valor => valor == null ? '—' : `${valor} m`;

    return (
        <Modal show size="lg" centered scrollable onHide={cerrar}>
            <Modal.Header closeButton>
                <Modal.Title>{titulo} #{registro.id}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <div className="row g-2">
                    <div className="col-md-6">
                        <p><strong>Cliente:</strong> {mostrar(esCotizacion ? registro.nombreContacto : registro.usuario?.nombre)}</p>
                        <p><strong>Correo:</strong> {mostrar(esCotizacion ? registro.emailContacto : registro.usuario?.email)}</p>
                        <p><strong>Fecha:</strong> {formatoFecha(esCotizacion ? registro.fechaSolicitud : registro.fecha)}</p>
                    </div>
                    <div className="col-md-6">
                        <p><strong>Estado:</strong> <span className={`badge bg-${coloresEstado[estado] || 'secondary'}`}>{formatoEstado(estado)}</span></p>
                        <p><strong>Dirección:</strong> {mostrar(esCotizacion ? registro.direccionObra : registro.direccionEntrega)}</p>
                        {esCotizacion && <p><strong>Teléfono:</strong> {mostrar(registro.telefonoContacto)}</p>}
                    </div>
                </div>
                <hr />
                {esCotizacion ? (
                    <>
                        <h5>Detalle del proyecto</h5>
                        <p><strong>Proyecto:</strong> {mostrar(registro.tipoProyecto)}</p>
                        <p><strong>Servicio:</strong> {mostrar(registro.servicio?.nombre)}</p>
                        <p><strong>Comuna:</strong> {mostrar(registro.comuna)}</p>
                        <p><strong>Ancho:</strong> {medida(registro.anchoMetros)} | <strong>Alto:</strong> {medida(registro.altoMetros)}</p>
                        <p><strong>Descripción del cliente:</strong></p>
                        <p style={{ whiteSpace: 'pre-wrap' }}>{registro.detalleCliente || 'Sin descripción.'}</p>
                        <p><strong>Respuesta administrativa:</strong></p>
                        <p style={{ whiteSpace: 'pre-wrap' }}>{registro.respuestaAdmin || 'Sin respuesta.'}</p>
                    </>
                ) : (
                    <>
                        <h5>Servicios adquiridos</h5>
                        {cargandoDetalle ? (
                            <p role="status">Cargando detalles...</p>
                        ) : errorDetalle ? (
                            <div className="alert alert-danger" role="alert">{errorDetalle}</div>
                        ) : detalles.length === 0 ? (
                            <p className="text-muted">No hay servicios registrados.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead>
                                    <tr>
                                        <th>Servicio</th>
                                        <th>Cantidad</th>
                                        <th>Precio unitario</th>
                                        <th>Subtotal</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {detalles.map(d => (
                                        <tr key={d.id}>
                                            <td>{mostrar(d.servicio?.nombre)}</td>
                                            <td>{mostrar(d.cantidad)}</td>
                                            <td>{d.precioUnitario == null ? '—' : formatoPrecio(d.precioUnitario)}</td>
                                            <td>{d.precioUnitario == null || d.cantidad == null ? '—' : formatoPrecio(Number(d.precioUnitario) * Number(d.cantidad))}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
                <hr />
                <h5 className="text-end">
                    {esCotizacion ? 'Monto cotizado: ' : 'Total de la orden: '}
                    {monto == null ? 'Sin presupuesto' : formatoPrecio(monto)}
                </h5>
            </Modal.Body>
            <Modal.Footer>
                <button type="button" className="btn btn-secondary" onClick={cerrar}>Cerrar</button>
            </Modal.Footer>
        </Modal>
    );
}

// Reportes comerciales

function ReporteComercial({ tipo }) {

    const esCotizacion = tipo === 'cotizaciones';
    const esVenta = tipo === 'ventas';

    const endpoints = esCotizacion
        ? endpointsCotizaciones
        : endpointsOrdenes;

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('Todos');
    const [mes, setMes] = useState('');

    const [exportando, setExportando] = useState(false);
    const [errorExcel, setErrorExcel] = useState('');
    const [seleccionada, setSeleccionada] = useState(null);

    const registros = datos[0] || [];

    // Unificar los datos de órdenes y cotizaciones
    // para reutilizar la misma tabla.

    const filas = registros.map(r => ({

        id: r.id,
        registro: r,

        cliente: esCotizacion
            ? r.nombreContacto
            : r.usuario?.nombre,

        fecha: esCotizacion
            ? r.fechaSolicitud
            : r.fecha,

        estado: esCotizacion
            ? r.estado
            : r.estadoOrden?.nombreEstado,

        proyecto: esCotizacion
            ? r.tipoProyecto
            : '',

        monto: esCotizacion
            ? r.montoCotizado
            : r.total

    }));

    // En ventas solo consideramos órdenes
    // que se encuentran en estados posteriores al pago.

    const registrosTipo = esVenta
        ? filas.filter(r => estadosPagados.includes(r.estado))
        : filas;

    const estados = [...new Set(
        registrosTipo
            .map(r => r.estado)
            .filter(Boolean)
    )];

    // Aplicar filtros

    const filtrados = registrosTipo.filter(r => {

        const texto = busqueda.trim().toLowerCase();

        const coincideBusqueda = [
            r.id,
            r.cliente,
            r.proyecto
        ].some(valor =>
            String(valor || '')
                .toLowerCase()
                .includes(texto)
        );

        const coincideEstado =
            filtroEstado === 'Todos' ||
            r.estado === filtroEstado;

        const coincideMes =
            !mes ||
            String(r.fecha || '').startsWith(mes);

        return (
            coincideBusqueda &&
            coincideEstado &&
            coincideMes
        );

    }).sort((a, b) => b.id - a.id);

    // Estadísticas de los registros filtrados

    const montoTotal = filtrados.reduce(
        (total, r) => total + Number(r.monto || 0),
        0
    );

    const pendientes = filtrados.filter(r =>
        [
            'PENDIENTE_REVISION',
            'PENDIENTE_PAGO'
        ].includes(r.estado)
    ).length;

    const pagados = filtrados.filter(r =>
        esCotizacion
            ? r.estado === 'PAGADA'
            : estadosPagados.includes(r.estado)
    ).length;

    const montoPromedio = filtrados.length > 0
        ? montoTotal / filtrados.length
        : 0;

    const titulo = esCotizacion
        ? 'Reporte de cotizaciones'
        : esVenta
            ? 'Reporte de ventas'
            : 'Reporte de órdenes';

    async function descargarExcel() {

        if (exportando) return;

        setExportando(true);
        setErrorExcel('');

        let urlTemporal = null;
        let enlace = null;

        try {

            const parametros = new URLSearchParams({

                busqueda: busqueda,
                estado: filtroEstado,
                mes: mes

            });

            const respuesta = await apiFetch(

                `/reportes/exportar/${tipo}?${parametros.toString()}`

            );

            if (!respuesta.ok) {

                throw new Error(
                    `Error HTTP ${respuesta.status}`
                );

            }

            const archivo = await respuesta.blob();

            if (archivo.size === 0) {

                throw new Error(
                    'El archivo Excel está vacío'
                );

            }

            urlTemporal =
                window.URL.createObjectURL(archivo);

            enlace = document.createElement('a');

            const nombres = {

                ventas: 'Reporte_Ventas_TACAR.xlsx',

                cotizaciones: 'Reporte_Cotizaciones_TACAR.xlsx',

                ordenes: 'Reporte_Ordenes_TACAR.xlsx'

            };

            enlace.href = urlTemporal;

            enlace.download = nombres[tipo];

            document.body.appendChild(enlace);

            enlace.click();

        } catch (error) {

            setErrorExcel(
                'No se pudo exportar el reporte: ' +
                error.message
            );

        } finally {

            if (enlace) {
                enlace.remove();
            }

            if (urlTemporal) {

                const url = urlTemporal;

                setTimeout(() => {

                    window.URL.revokeObjectURL(url);

                }, 1000);

            }

            setExportando(false);

        }

    }

    if (cargando) {

        return (
            <div className="admin-card text-center py-5">

                <div className="spinner-border text-secondary" />

                <p className="text-muted mt-3 mb-0">
                    Cargando reporte...
                </p>

            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-danger">

                <p>{error}</p>

                <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={recargar}
                >
                    Reintentar
                </button>

            </div>
        );
    }

    return (
        <>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <h4 className="fw-bold mb-1">
                        {titulo}
                    </h4>

                    <p className="text-muted small mb-0">
                        {esVenta
                            ? 'Ventas según estado de la orden y mes de creación.'
                            : 'Estadísticas según los filtros seleccionados.'}
                    </p>

                </div>

                <div className="d-flex gap-2 flex-wrap">
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={recargar}
                        disabled={exportando}
                    >
                        Actualizar datos
                    </button>
                    <button
                        type="button"
                        className="btn btn-success btn-sm d-flex align-items-center gap-2"
                        onClick={descargarExcel}
                        disabled={exportando || filtrados.length === 0}
                    >
                        {exportando ? (
                            <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                        ) : (
                            <AdminIcon nombre="excel" size={18} />
                        )}
                        {exportando ? 'Exportando...' : 'Exportar Excel'}
                    </button>
                </div>

            </div>

            {errorExcel && (
                <div className="alert alert-danger" role="alert">
                    {errorExcel}
                </div>
            )}

            {/* Filtros del reporte */}

            <div className="admin-card mb-4">

                <div className="row g-3">

                    <div className="col-md-5">

                        <label className="form-label">
                            Buscar registro
                        </label>

                        <input
                            className="form-control"
                            placeholder="Buscar por ID, cliente o proyecto..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />

                    </div>

                    <div className="col-md-4">

                        <label className="form-label">
                            Estado
                        </label>

                        <select
                            className="form-select"
                            value={filtroEstado}
                            onChange={e => setFiltroEstado(e.target.value)}
                        >

                            <option value="Todos">
                                Todos los estados
                            </option>

                            {estados.map(estado => (
                                <option
                                    key={estado}
                                    value={estado}
                                >
                                    {formatoEstado(estado)}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div className="col-md-3">

                        <label className="form-label">
                            Mes de registro
                        </label>

                        <input
                            type="month"
                            className="form-control"
                            value={mes}
                            onChange={e => setMes(e.target.value)}
                        />

                    </div>

                    <div className="col-12">

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => {
                                setBusqueda('');
                                setFiltroEstado('Todos');
                                setMes('');
                            }}
                        >
                            Limpiar filtros
                        </button>

                    </div>

                </div>

            </div>

            {/* Indicadores */}

            <div className="row g-3 mb-4">

                <div className="col-sm-6 col-xl-3">

                    <Indicador
                        titulo={esVenta
                            ? 'Órdenes pagadas'
                            : 'Total de registros'
                        }
                        valor={filtrados.length}
                        icono="reportes"
                    />

                </div>

                <div className="col-sm-6 col-xl-3">

                    <Indicador
                        titulo={esCotizacion
                            ? 'Monto presupuestado'
                            : esVenta
                                ? 'Monto de ventas'
                                : 'Monto de órdenes'
                        }
                        valor={formatoPrecio(montoTotal)}
                        icono="dinero"
                    />

                </div>

                <div className="col-sm-6 col-xl-3">

                    <Indicador
                        titulo={esVenta
                            ? 'Monto promedio por venta'
                            : 'Pendientes de revisión o pago'
                        }
                        valor={esVenta
                            ? formatoPrecio(montoPromedio)
                            : pendientes
                        }
                        icono={esVenta
                            ? 'dinero'
                            : 'cotizaciones'
                        }
                    />

                </div>

                <div className="col-sm-6 col-xl-3">

                    <Indicador
                        titulo={esVenta
                            ? 'Órdenes entregadas'
                            : 'Registros pagados'
                        }
                        valor={esVenta
                            ? filtrados.filter(
                                r => r.estado === 'ENTREGADO'
                            ).length
                            : pagados
                        }
                        icono="entrega"
                    />

                </div>

            </div>

            {/* Tabla del reporte */}

            <div className="admin-card">

                <h5 className="fw-semibold mb-3">
                    Detalle de registros
                </h5>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead>

                        <tr>
                            <th>ID</th>
                            <th>Cliente</th>

                            {esCotizacion && (
                                <th>Proyecto</th>
                            )}

                            <th>Fecha</th>
                            <th>Monto</th>
                            <th>Estado</th>
                            <th>Acción</th>
                        </tr>

                        </thead>

                        <tbody>

                        {filtrados.map(r => (

                            <tr key={r.id}>

                                <td>#{r.id}</td>

                                <td>
                                    {r.cliente || '—'}
                                </td>

                                {esCotizacion && (
                                    <td>{r.proyecto || '—'}</td>
                                )}

                                <td>
                                    {formatoFecha(r.fecha)}
                                </td>

                                <td className="fw-semibold">

                                    {r.monto == null
                                        ? 'Sin presupuesto'
                                        : formatoPrecio(r.monto)
                                    }

                                </td>

                                <td>

                                        <span className={`badge bg-${
                                            coloresEstado[r.estado] ||
                                            'secondary'
                                        }`}>

                                            {formatoEstado(r.estado)}

                                        </span>

                                </td>
                                <td>
                                    <button type="button" className="btn btn-sm admin-btn-primary"
                                            onClick={() => setSeleccionada(r.registro)}>
                                        Ver detalle
                                    </button>
                                </td>

                            </tr>

                        ))}

                        {filtrados.length === 0 && (

                            <tr>

                                <td
                                    colSpan={esCotizacion ? 7 : 6}
                                    className="text-center text-muted py-5"
                                >
                                    No hay registros para mostrar.
                                </td>

                            </tr>

                        )}

                        </tbody>

                    </table>

                </div>

                <small className="text-muted">
                    Total de registros encontrados: {filtrados.length}
                </small>

            </div>

            {seleccionada && (
                <DetalleRegistro
                    key={seleccionada.id}
                    registro={seleccionada}
                    esCotizacion={esCotizacion}
                    esVenta={esVenta}
                    cerrar={() => setSeleccionada(null)}
                />
            )}

        </>
    );
}

// Página principal de reportes

export default function ReportesAdmin() {

    const [pestana, setPestana] = useState('auditoria');

    return (
        <div>

            <div className="mb-4">

                <h2 className="fw-bold">
                    Reportes y estadísticas
                </h2>

                <p className="text-muted mb-0">
                    Consulta el historial y la actividad comercial
                    de TACAR SpA.
                </p>

            </div>

            {/* Navegación entre reportes */}

            <div className="admin-reportes-tabs mb-4">

                {pestanas.map(item => (

                    <button
                        key={item.id}
                        type="button"
                        className={`admin-reporte-tab ${
                            pestana === item.id ? 'activo' : ''
                        }`}
                        aria-pressed={pestana === item.id}
                        onClick={() => setPestana(item.id)}
                    >

                        <AdminIcon nombre={item.icono} />

                        <span>{item.nombre}</span>

                    </button>

                ))}

            </div>

            {pestana === 'auditoria' ? (

                <AuditoriaAdmin />

            ) : (

                <ReporteComercial
                    key={pestana}
                    tipo={pestana}
                />

            )}

        </div>
    );
}
