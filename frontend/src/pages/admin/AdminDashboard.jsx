import { Link } from 'react-router-dom';
import AdminIcon from '../../components/admin/AdminIcon';

import {
  useDatosAdmin,
  formatoPrecio,
  formatoFecha,
  formatoEstado
} from './adminUtils';

const endpoints = [
  '/cotizaciones',
  '/ordenes',
  '/admin/servicios',
  '/usuarios'
];

const estadosCotizaciones = [
  {
    nombre: 'Pendientes',
    estado: 'PENDIENTE_REVISION',
    color: 'warning'
  },
  {
    nombre: 'Cotizadas',
    estado: 'COTIZADA',
    color: 'primary'
  },
  {
    nombre: 'Pagadas',
    estado: 'PAGADA',
    color: 'success'
  },
  {
    nombre: 'Rechazadas',
    estado: 'RECHAZADA',
    color: 'danger'
  }
];

const estadosOrdenes = [
  {
    nombre: 'Pendientes de pago',
    estado: 'PENDIENTE_PAGO',
    color: 'warning'
  },
  {
    nombre: 'Pagadas',
    estado: 'PAGADO',
    color: 'success'
  },
  {
    nombre: 'En fabricación',
    estado: 'EN_FABRICACION',
    color: 'primary'
  },
  {
    nombre: 'Listas para entrega',
    estado: 'LISTO_ENTREGA',
    color: 'info'
  },
  {
    nombre: 'Entregadas',
    estado: 'ENTREGADO',
    color: 'success'
  },
  {
    nombre: 'Canceladas',
    estado: 'CANCELADO',
    color: 'danger'
  }
];

const estadosConPago = [
  'PAGADO',
  'EN_FABRICACION',
  'LISTO_ENTREGA',
  'ENTREGADO'
];

// Componente reutilizable para los indicadores

function TarjetaIndicador({
                            titulo,
                            valor,
                            icono,
                            descripcion,
                            ruta
                          }) {

  return (
      <div className="admin-card admin-indicador">

        <div className="d-flex justify-content-between align-items-start gap-2">

          <small className="text-muted">
            {titulo}
          </small>

          <div className="admin-indicador-icono">
            <AdminIcon nombre={icono} size={21} />
          </div>

        </div>

        <div className="admin-metrica mt-2">
          {valor}
        </div>

        <small className="text-muted">
          {descripcion}
        </small>

        <Link
            to={ruta}
            className="admin-enlace-detalle"
        >
          Ver detalle
          <AdminIcon nombre="flecha" size={15} />
        </Link>

      </div>
  );
}

// Componente reutilizable para los gráficos

function GraficoEstados({ titulo, estados, total }) {

  return (
      <div className="admin-card">

        <h5 className="fw-semibold mb-1">
          {titulo}
        </h5>

        <p className="text-muted small mb-4">
          Total de registros: {total}
        </p>

        {estados.map(e => {

          const porcentaje = total > 0
              ? Math.round(e.cantidad / total * 100)
              : 0;

          return (
              <div key={e.estado} className="mb-3">

                <div className="d-flex justify-content-between mb-1">

                            <span className="small">
                                {e.nombre}
                            </span>

                  <span className="small fw-semibold">
                                {e.cantidad} ({porcentaje}%)
                            </span>

                </div>

                <div
                    className="progress"
                    style={{ height: '9px' }}
                >

                  <div
                      className={`progress-bar bg-${e.color}`}
                      style={{ width: `${porcentaje}%` }}
                      role="progressbar"
                      aria-label={e.nombre}
                      aria-valuenow={porcentaje}
                      aria-valuemin={0}
                      aria-valuemax={100}
                  />

                </div>

              </div>
          );
        })}

      </div>
  );
}

export default function AdminDashboard() {

  const { datos, cargando, error, recargar } =
      useDatosAdmin(endpoints);

  const [
    cotizaciones = [],
    ordenes = [],
    servicios = [],
    usuarios = []
  ] = datos;

  const contarCotizaciones = estado =>
      cotizaciones.filter(c => c.estado === estado).length;

  const contarOrdenes = estado =>
      ordenes.filter(
          o => o.estadoOrden?.nombreEstado === estado
      ).length;

  const pendientes = contarCotizaciones('PENDIENTE_REVISION');

  const cotizadas = contarCotizaciones('COTIZADA');

  const fabricacion = contarOrdenes('EN_FABRICACION');

  const pendientesEntrega = contarOrdenes('LISTO_ENTREGA');

  const clientes = usuarios.filter(
      u => u.esadmin !== true
  ).length;

  // Consideramos las órdenes con estados posteriores al pago.
  // No sumamos las cotizaciones para evitar duplicar importes.

  const montoOrdenesPagadas = ordenes
      .filter(o =>
          estadosConPago.includes(o.estadoOrden?.nombreEstado)
      )
      .reduce((total, o) =>
          total + Number(o.total || 0), 0
      );

  const graficoCotizaciones = estadosCotizaciones.map(e => ({
    ...e,
    cantidad: contarCotizaciones(e.estado)
  }));

  const graficoOrdenes = estadosOrdenes.map(e => ({
    ...e,
    cantidad: contarOrdenes(e.estado)
  }));

  const cotizacionesRecientes = [...cotizaciones]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

  const ordenesRecientes = [...ordenes]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

  const indicadores = [
    {
      titulo: 'Cotizaciones pendientes',
      valor: pendientes,
      icono: 'cotizaciones',
      descripcion: 'Solicitudes por revisar',
      ruta: '/admin/cotizaciones'
    },
    {
      titulo: 'Presupuestos realizados',
      valor: cotizadas,
      icono: 'cotizaciones',
      descripcion: 'Actualmente cotizadas',
      ruta: '/admin/cotizaciones'
    },
    {
      titulo: 'Órdenes en fabricación',
      valor: fabricacion,
      icono: 'servicios',
      descripcion: 'Trabajos en proceso',
      ruta: '/admin/ordenes'
    },
    {
      titulo: 'Clientes registrados',
      valor: clientes,
      icono: 'usuarios',
      descripcion: 'Cuentas de clientes',
      ruta: '/admin/usuarios'
    },
    {
      titulo: 'Servicios del catálogo',
      valor: servicios.length,
      icono: 'categorias',
      descripcion: 'Servicios registrados',
      ruta: '/admin/servicios'
    },
    {
      titulo: 'Monto de órdenes pagadas',
      valor: formatoPrecio(montoOrdenesPagadas),
      icono: 'dinero',
      descripcion: 'Total según estado de las órdenes',
      ruta: '/admin/ordenes'
    }
  ];

  return (
      <div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

          <div>
            <h2 className="fw-bold">
              Resumen general
            </h2>

            <p className="text-muted mb-0">
              Información y actividad de TACAR SpA.
            </p>
          </div>

          <button
              className="btn btn-outline-secondary"
              onClick={recargar}
              disabled={cargando}
          >
            Actualizar datos
          </button>

        </div>

        {cargando ? (

            <div className="admin-card text-center py-5">

              <div className="spinner-border text-secondary" />

              <p className="text-muted mt-3 mb-0">
                Cargando información...
              </p>

            </div>

        ) : error ? (

            <div className="alert alert-danger">
              {error}
            </div>

        ) : (
            <>

              {/* Indicadores principales */}

              <div className="row g-3 mb-4">

                {indicadores.map(i => (
                    <div
                        className="col-sm-6 col-xl-4"
                        key={i.titulo}
                    >
                      <TarjetaIndicador {...i} />
                    </div>
                ))}

              </div>

              {/* Gráficos */}

              <div className="row g-4 mb-4">

                <div className="col-lg-6">

                  <GraficoEstados
                      titulo="Estado de cotizaciones"
                      estados={graficoCotizaciones}
                      total={cotizaciones.length}
                  />

                </div>

                <div className="col-lg-6">

                  <GraficoEstados
                      titulo="Estado de órdenes"
                      estados={graficoOrdenes}
                      total={ordenes.length}
                  />

                </div>

              </div>

              {/* Tareas pendientes */}

              <div className="admin-card mb-4">

                <h5 className="fw-semibold mb-3">
                  Operaciones pendientes
                </h5>

                <div className="row g-3">

                  <div className="col-md-4">

                    <Link
                        to="/admin/cotizaciones"
                        className="admin-tarea"
                    >

                      <AdminIcon nombre="cotizaciones" />

                      <span>Cotizaciones por revisar</span>

                      <strong>{pendientes}</strong>

                    </Link>

                  </div>

                  <div className="col-md-4">

                    <Link
                        to="/admin/ordenes"
                        className="admin-tarea"
                    >

                      <AdminIcon nombre="entrega" />

                      <span>Pedidos por entregar</span>

                      <strong>{pendientesEntrega}</strong>

                    </Link>

                  </div>

                  <div className="col-md-4">

                    <Link
                        to="/admin/ordenes"
                        className="admin-tarea"
                    >

                      <AdminIcon nombre="dinero" />

                      <span>Pagos pendientes</span>

                      <strong>
                        {contarOrdenes('PENDIENTE_PAGO')}
                      </strong>

                    </Link>

                  </div>

                </div>

              </div>

              {/* Cotizaciones recientes */}

              <div className="admin-card mb-4">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <h5 className="fw-semibold mb-0">
                    Cotizaciones recientes
                  </h5>

                  <Link
                      to="/admin/cotizaciones"
                      className="admin-enlace-detalle m-0"
                  >
                    Ver todas
                  </Link>

                </div>

                <div className="table-responsive">

                  <table className="table table-hover align-middle">

                    <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Proyecto</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                    </thead>

                    <tbody>

                    {cotizacionesRecientes.map(c => (
                        <tr key={c.id}>
                          <td>#{c.id}</td>
                          <td>{c.nombreContacto || '—'}</td>
                          <td>{c.tipoProyecto || '—'}</td>
                          <td>{formatoFecha(c.fechaSolicitud)}</td>
                          <td>
                                                <span className={`badge bg-${
                                                    estadosCotizaciones.find(
                                                        e => e.estado === c.estado
                                                    )?.color || 'secondary'
                                                }`}>
                                                    {formatoEstado(c.estado)}
                                                </span>
                          </td>
                        </tr>
                    ))}

                    {cotizacionesRecientes.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center text-muted py-4">
                            No hay cotizaciones registradas.
                          </td>
                        </tr>
                    )}

                    </tbody>

                  </table>

                </div>

              </div>

              {/* Órdenes recientes */}

              <div className="admin-card">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <h5 className="fw-semibold mb-0">
                    Órdenes recientes
                  </h5>

                  <Link
                      to="/admin/ordenes"
                      className="admin-enlace-detalle m-0"
                  >
                    Ver todas
                  </Link>

                </div>

                <div className="table-responsive">

                  <table className="table table-hover align-middle">

                    <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th>Total</th>
                      <th>Estado</th>
                    </tr>
                    </thead>

                    <tbody>

                    {ordenesRecientes.map(o => (
                        <tr key={o.id}>
                          <td>#{o.id}</td>
                          <td>{o.usuario?.nombre || '—'}</td>
                          <td>{formatoFecha(o.fecha)}</td>
                          <td>{formatoPrecio(o.total)}</td>
                          <td>
                            {formatoEstado(
                                o.estadoOrden?.nombreEstado
                            )}
                          </td>
                        </tr>
                    ))}

                    {ordenesRecientes.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center text-muted py-4">
                            No hay órdenes registradas.
                          </td>
                        </tr>
                    )}

                    </tbody>

                  </table>

                </div>

              </div>

            </>
        )}

      </div>
  );
}