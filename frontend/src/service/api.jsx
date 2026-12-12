export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

/**
 * Wrapper sobre fetch que inyecta automáticamente Authorization: Bearer <token>
 * y Content-Type: application/json (excepto cuando se envían archivos con FormData).
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const esFormData = options.body instanceof FormData;

  const headers = {
    ...(!esFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Si el token expiró o fue rechazado (y no es un intento de login), limpiar sesión
  if (
    response.status === 401 &&
    token &&
    endpoint !== '/usuarios/login' &&
    endpoint !== '/auth/google'
  ) {
    localStorage.removeItem('token');
    localStorage.removeItem('usuarioActivo');
  }

  return response;
}