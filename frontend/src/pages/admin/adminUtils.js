import { useEffect, useState } from 'react';
import { apiFetch } from '../../service/api';

// Peticiones a la API

export async function peticionAdmin(endpoint, options = {}) {
    const res = await apiFetch(endpoint, options);

    if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
            throw new Error('Acceso no autorizado. Revisa tu sesión.');
        }

        if (res.status === 404) {
            throw new Error('El registro no fue encontrado.');
        }

        if (res.status === 409) {
            throw new Error('La operación presenta un conflicto.');
        }

        throw new Error(`No se pudo completar la operación (${res.status}).`);
    }

    return res;
}

export async function obtenerDatos(endpoint, options = {}) {
    const res = await peticionAdmin(endpoint, options);
    return res.json();
}

// Cargar y actualizar listas de la base de datos

export function useDatosAdmin(endpoints) {
    const [datos, setDatos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function cargar() {
            try {
                const resultados = await Promise.all(
                    endpoints.map(endpoint =>
                        obtenerDatos(endpoint, {
                            signal: controller.signal,
                            cache: 'no-store'
                        })
                    )
                );

                if (!controller.signal.aborted) {
                    setDatos(resultados);
                    setError('');
                }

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

        cargar();

        return () => controller.abort();

    }, [endpoints, version]);

    function recargar() {
        setCargando(true);
        setVersion(anterior => anterior + 1);
    }

    return { datos, cargando, error, recargar };
}

// Formatos utilizados en las páginas

export function formatoPrecio(valor) {
    if (valor == null) return '—';

    return Number(valor).toLocaleString('es-CL', {
        style: 'currency',
        currency: 'CLP'
    });
}

export function formatoFecha(fecha) {
    if (!fecha) return '—';

    const valor = new Date(fecha);

    return Number.isNaN(valor.getTime())
        ? '—'
        : valor.toLocaleString('es-CL');
}

export function formatoEstado(estado) {
    return estado?.replaceAll('_', ' ') || 'Sin estado';
}