import { describe, it, expect } from 'vitest';

const API_URL = 'http://localhost:8080/api';

describe('Integración Real: Frontend -> Spring Boot (H2) en localhost:8080', () => {
  it('GET /api/servicios debe responder 200 y traer servicios desde la BD H2', async () => {
    const res = await fetch(`${API_URL}/servicios`);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('nombre');
  });

  it('GET /api/categorias debe responder 200 y devolver categorías', async () => {
    const res = await fetch(`${API_URL}/categorias`);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('GET /api/regiones debe responder 200 y devolver regiones de Chile', async () => {
    const res = await fetch(`${API_URL}/regiones`);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('GET /api/usuarios sin JWT debe ser bloqueado por Spring Security (403)', async () => {
    const res = await fetch(`${API_URL}/usuarios`);
    expect([401, 403]).toContain(res.status);
  });

  it('POST /api/usuarios y /api/usuarios/login deben registrar en H2 y devolver JWT real', async () => {
    const emailPrueba = `test.integracion.${Date.now()}@tacar.cl`;
    const passwordPrueba = 'TacarTest2026!';

    // 1. Registrar usuario real en H2
    const resRegistro = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Usuario Prueba Integración',
        email: emailPrueba,
        password: passwordPrueba,
        direccion: 'Av. Industrial 123',
        region: 'Región Metropolitana de Santiago',
        comuna: 'Las Condes',
        telefono: '+56912345678',
        esadmin: false,
      }),
    });

    expect(resRegistro.ok).toBe(true);

    // 2. Iniciar sesión con ese usuario y validar JWT
    const resLogin = await fetch(`${API_URL}/usuarios/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailPrueba,
        password: passwordPrueba,
      }),
    });

    expect(resLogin.status).toBe(200);
    const loginData = await resLogin.json();
    expect(loginData.token).toBeTruthy();
    expect(loginData.usuario.email).toBe(emailPrueba);
  });
});