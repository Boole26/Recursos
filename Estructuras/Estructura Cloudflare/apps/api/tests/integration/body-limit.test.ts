// Tamaño máximo del cuerpo: un cuerpo enorme se rechaza con 413 antes de leerlo y validarlo,
// en rutas públicas y con sesión. Ver MAX_BODY_BYTES en src/app.ts.
import { describe, expect, it } from 'vitest';
import { APP_URL, app, call, createBusiness, env, signUpVerified } from '../helpers';

const huge = 'a'.repeat(2_000_000);

describe('tamaño máximo del cuerpo', () => {
  it('rechaza con 413 un cuerpo de 2 MB en una ruta pública', async () => {
    const res = await app.request(
      '/api/auth/sign-up/email',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: APP_URL },
        body: JSON.stringify({ name: huge, email: 'grande@ejemplo.test', password: 'x' }),
      },
      env,
    );
    expect(res.status).toBe(413);
    expect(((await res.json()) as { error: { code: string } }).error.code).toBe(
      'payload_too_large',
    );
  });

  it('rechaza con 413 un cuerpo de 2 MB en una ruta con sesión', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session, 'Negocio de Ana');
    const r = await call('PATCH', '/api/businesses/current', {
      session: ana.session,
      businessId: biz,
      body: { name: huge },
    });
    expect(r.status).toBe(413);
    expect(r.json.error.code).toBe('payload_too_large');
  });

  it('un cuerpo normal sigue pasando', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session, 'Negocio de Ana');
    const r = await call('PATCH', '/api/businesses/current', {
      session: ana.session,
      businessId: biz,
      body: { name: 'Otro nombre' },
    });
    expect(r.status).toBe(200);
  });
});
