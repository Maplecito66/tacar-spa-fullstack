export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('tacar_token');
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers);
  const esApiTacar = new URL(url, window.location.origin).origin ===
      new URL(API_BASE_URL, window.location.origin).origin;

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && esApiTacar && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401 && esApiTacar && token &&
      endpoint !== '/usuarios/login' && endpoint !== '/auth/google' &&
      localStorage.getItem('tacar_token') === token) {
    localStorage.removeItem('tacar_token');
    localStorage.removeItem('tacar_usuarioActivo');
    window.dispatchEvent(new Event('tacar:sesion-vencida'));
  }
  return response;
}
