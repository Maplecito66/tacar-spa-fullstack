import { useState } from 'react';
import { useDatosAdmin, peticionAdmin } from './adminUtils';

const endpoints = ['/categorias'];

export default function CategoriasAdmin() {

    const { datos, cargando, error, recargar } =
        useDatosAdmin(endpoints);

    const [categorias = []] = datos;

    const [nombre, setNombre] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [errorOperacion, setErrorOperacion] = useState('');

    function cancelar() {
        setNombre('');
        setEditandoId(null);
        setErrorOperacion('');
    }

    function editar(categoria) {
        setEditandoId(categoria.idCategoria);
        setNombre(categoria.nombreCategoria);
        setMensaje('');
        setErrorOperacion('');
    }

    async function guardar(e) {

        e.preventDefault();

        if (guardando) return;

        setErrorOperacion('');
        setMensaje('');

        if (!nombre.trim()) {
            setErrorOperacion('Ingresa un nombre.');
            return;
        }

        const repetida = categorias.some(c =>
            c.nombreCategoria.toLowerCase() === nombre.trim().toLowerCase() &&
            c.idCategoria !== editandoId
        );

        if (repetida) {
            setErrorOperacion('Ya existe una categoría con ese nombre.');
            return;
        }

        setGuardando(true);

        try {

            const endpoint = editandoId
                ? `/categorias/${editandoId}`
                : '/categorias';

            await peticionAdmin(endpoint, {
                method: editandoId ? 'PUT' : 'POST',
                body: JSON.stringify({
                    nombreCategoria: nombre.trim()
                })
            });

            setMensaje(editandoId
                ? 'Categoría actualizada correctamente.'
                : 'Categoría creada correctamente.'
            );

            cancelar();
            recargar();

        } catch (err) {
            setErrorOperacion(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(categoria) {

        if (guardando) return;

        if (!window.confirm(
            `¿Eliminar la categoría "${categoria.nombreCategoria}"?`
        )) return;

        setGuardando(true);
        setMensaje('');
        setErrorOperacion('');

        try {

            await peticionAdmin(
                `/categorias/${categoria.idCategoria}`,
                { method: 'DELETE' }
            );

            if (editandoId === categoria.idCategoria) {
                cancelar();
            }

            setMensaje('Categoría eliminada correctamente.');
            recargar();

        } catch {
            setErrorOperacion(
                'No se pudo eliminar la categoría. Puede tener servicios asociados.'
            );
        } finally {
            setGuardando(false);
        }
    }

    const filtradas = categorias.filter(c =>
        c.nombreCategoria.toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <div>

            <h2 className="fw-bold">Gestión de categorías</h2>
            <p className="text-muted mb-4">
                Organiza los servicios del catálogo.
            </p>

            {mensaje && (
                <div className="alert alert-success">{mensaje}</div>
            )}

            {(error || errorOperacion) && (
                <div className="alert alert-danger">
                    {errorOperacion || error}
                </div>
            )}

            <div className="row g-4">

                <div className="col-lg-4">

                    <div className="admin-card">

                        <h5 className="mb-4">
                            {editandoId
                                ? 'Editar categoría'
                                : 'Nueva categoría'}
                        </h5>

                        <form onSubmit={guardar}>

                            <label className="form-label">
                                Nombre de la categoría
                            </label>

                            <input
                                className="form-control mb-3"
                                placeholder="Ej. Portones"
                                value={nombre}
                                maxLength="100"
                                onChange={e => setNombre(e.target.value)}
                                required
                                disabled={guardando}
                            />

                            <button
                                className="btn admin-btn-primary w-100"
                                disabled={guardando || cargando}
                            >
                                {guardando ? 'Guardando...' : 'Guardar'}
                            </button>

                            {editandoId && (
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary w-100 mt-2"
                                    disabled={guardando}
                                    onClick={cancelar}
                                >
                                    Cancelar
                                </button>
                            )}

                        </form>

                    </div>

                </div>

                <div className="col-lg-8">

                    <div className="admin-card">

                        <input
                            className="form-control mb-4"
                            placeholder="Buscar categoría..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />

                        {cargando ? (
                            <p>Cargando categorías...</p>
                        ) : (

                            <div className="table-responsive">

                                <table className="table table-hover">

                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nombre</th>
                                        <th>Acciones</th>
                                    </tr>
                                    </thead>

                                    <tbody>

                                    {filtradas.map(c => (
                                        <tr key={c.idCategoria}>

                                            <td>#{c.idCategoria}</td>
                                            <td>{c.nombreCategoria}</td>

                                            <td>
                                                <div className="d-flex gap-2">

                                                    <button
                                                        className="btn btn-outline-secondary btn-sm"
                                                        disabled={guardando}
                                                        onClick={() => editar(c)}
                                                    >
                                                        Editar
                                                    </button>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        disabled={guardando}
                                                        onClick={() => eliminar(c)}
                                                    >
                                                        Eliminar
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}

                                    {filtradas.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="text-center py-4">
                                                No hay categorías para mostrar.
                                            </td>
                                        </tr>
                                    )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}