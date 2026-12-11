import { useState } from 'react';
import {
    useDatosAdmin,
    peticionAdmin,
    formatoFecha,
    formatoEstado
} from './adminUtils';

const endpoints = ['/reportes'];

export default function ReportesAdmin() {

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [reportes = []] = datos;

    const [filtroTipo, setFiltroTipo] = useState('Todos');
    const [busqueda, setBusqueda] = useState('');
    const [exportando, setExportando] = useState(false);
    const [errorExcel, setErrorExcel] = useState('');

    const tipos = [...new Set(
        reportes.map(r => r.tipoReporte).filter(Boolean)
    )].sort();

    const filtrados = reportes.filter(r => {

        const coincideTipo =
            filtroTipo === 'Todos' ||
            r.tipoReporte === filtroTipo;

        const texto = [
            r.id,
            r.tipoReporte,
            r.especialidad,
            r.descripcion
        ].join(' ').toLowerCase();

        return coincideTipo &&
            texto.includes(busqueda.toLowerCase());

    }).sort((a, b) => b.id - a.id);

    const colores = {
        Nuevo: 'success',
        Editar: 'primary',
        Eliminar: 'danger'
    };

    async function exportarExcel() {

        if (exportando) return;

        setExportando(true);
        setErrorExcel('');

        try {

            const res = await peticionAdmin(
                `/reportes/exportar?tipo=${encodeURIComponent(filtroTipo)}`
            );

            const archivo = await res.blob();
            const url = URL.createObjectURL(archivo);

            const enlace = document.createElement('a');

            enlace.href = url;
            enlace.download = `Reportes_TACAR_${filtroTipo}.xlsx`;
            enlace.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

        } catch (err) {
            setErrorExcel(err.message);
        } finally {
            setExportando(false);
        }
    }

    return (
        <div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <h2 className="fw-bold">Reportes y auditoría</h2>
                    <p className="text-muted mb-0">
                        Historial de operaciones registradas en el sistema.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-2">

                    <button
                        className="btn btn-outline-secondary"
                        disabled={cargando}
                        onClick={recargar}
                    >
                        Actualizar
                    </button>

                    <button
                        className="btn btn-success"
                        disabled={exportando || cargando || !!error}
                        onClick={exportarExcel}
                    >
                        {exportando
                            ? 'Exportando...'
                            : 'Exportar Excel'}
                    </button>

                </div>

            </div>

            {(error || errorExcel) && (
                <div className="alert alert-danger">
                    {errorExcel || error}
                </div>
            )}

            <div className="row g-3 mb-4">

                <div className="col-md-3">
                    <div className="admin-card">
                        <small className="text-muted">
                            Total de registros
                        </small>
                        <div className="admin-metrica">
                            {reportes.length}
                        </div>
                    </div>
                </div>

                {['Nuevo', 'Editar', 'Eliminar'].map(tipo => (
                    <div className="col-md-3" key={tipo}>

                        <div className="admin-card">

                            <small className="text-muted">
                                {{
                                    Nuevo: 'Creaciones',
                                    Editar: 'Modificaciones',
                                    Eliminar: 'Eliminaciones'
                                }[tipo]}
                            </small>

                            <div className="admin-metrica">
                                {reportes.filter(
                                    r => r.especialidad === tipo
                                ).length}
                            </div>

                        </div>

                    </div>
                ))}

            </div>

            <div className="admin-card">

                <div className="row g-3 mb-3">

                    <div className="col-md-8">
                        <input
                            className="form-control"
                            placeholder="Buscar operación o descripción..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="col-md-4">
                        <select
                            className="form-select"
                            value={filtroTipo}
                            onChange={e => setFiltroTipo(e.target.value)}
                        >
                            <option value="Todos">Todos los tipos</option>

                            {tipos.map(tipo => (
                                <option key={tipo} value={tipo}>
                                    {tipo}
                                </option>
                            ))}

                        </select>
                    </div>

                </div>

                <p className="small text-muted">
                    {filtrados.length} registros encontrados.
                    Excel exporta por tipo de reporte, no por texto de búsqueda.
                </p>

                {cargando ? (
                    <p>Cargando reportes...</p>
                ) : (

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Fecha</th>
                                <th>Tipo</th>
                                <th>Operación</th>
                                <th>Descripción</th>
                                <th>Estado</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filtrados.map(r => (
                                <tr key={r.id}>

                                    <td>#{r.id}</td>
                                    <td>{formatoFecha(r.fecha)}</td>
                                    <td>{r.tipoReporte}</td>

                                    <td>
                                            <span className={`badge bg-${
                                                colores[r.especialidad]
                                                || 'secondary'
                                            }`}>
                                                {r.especialidad}
                                            </span>
                                    </td>

                                    <td className="text-break">
                                        {r.descripcion}
                                    </td>

                                    <td>
                                        {formatoEstado(
                                            r.estadoReporte?.nombreEstado
                                        )}
                                    </td>

                                </tr>
                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-4">
                                        No hay reportes para mostrar.
                                    </td>
                                </tr>
                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}