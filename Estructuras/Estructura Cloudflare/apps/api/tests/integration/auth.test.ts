import { describe, expect, it } from 'vitest';
import {
  APP_URL,
  app,
  call,
  env,
  cookieFrom,
  lastLinkTo,
  outbox,
  PASSWORD,
  signIn,
  uniqueEmail,
} from '../helpers';

describe('cuenta: registro, verificación y contraseña', () => {
  it('responde /api/health con la base conectada', async () => {
    const r = await call('GET', '/api/health');
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ ok: true, db: 'ok' });
  });

  it('registra, manda el correo en el idioma de la persona y entra al confirmar', async () => {
    const email = uniqueEmail('ana');
    const up = await call('POST', '/api/auth/sign-up/email', {
      body: { name: 'Ana', email, password: PASSWORD, locale: 'en', callbackURL: '/' },
    });
    expect(up.status).toBe(200);

    const mail = outbox.findLast((m) => m.to === email);
    expect(mail?.kind).toBe('verify_email');
    expect(mail?.subject).toBe('Confirm your email for Mi Producto');
    expect(mail?.html).toContain('logo-negativo.png');

    // Sin confirmar no puede entrar.
    const early = await call('POST', '/api/auth/sign-in/email', {
      body: { email, password: PASSWORD },
    });
    expect(early.status).toBe(403);

    // El enlace del correo confirma y abre sesión (autoSignInAfterVerification).
    const link = new URL(lastLinkTo(email, 'verify_email'));
    expect(link.origin).toBe(APP_URL);
    const verify = await call('GET', link.pathname + link.search);
    expect([200, 302]).toContain(verify.status);
    const cookie = cookieFrom(verify.res);
    expect(cookie).toContain('app.session_token');

    const me = await call('GET', '/api/me', { session: { cookie } });
    expect(me.status).toBe(200);
    expect(me.json.user).toMatchObject({ email, emailVerified: true, locale: 'en' });
    expect(me.json.memberships).toEqual([]);
  });

  it('rechaza /api/me sin sesión', async () => {
    const r = await call('GET', '/api/me');
    expect(r.status).toBe(401);
    expect(r.json.error.code).toBe('unauthorized');
  });

  it('cambia la contraseña con el enlace del correo', async () => {
    const email = uniqueEmail('beto');
    await call('POST', '/api/auth/sign-up/email', {
      body: { name: 'Beto', email, password: PASSWORD },
    });
    const verify = new URL(lastLinkTo(email, 'verify_email'));
    await call('GET', verify.pathname + verify.search);

    const req = await call('POST', '/api/auth/request-password-reset', {
      body: { email, redirectTo: `${APP_URL}/reset-password` },
    });
    expect(req.status).toBe(200);
    const mail = outbox.findLast((m) => m.to === email && m.kind === 'reset_password');
    expect(mail?.subject).toBe('Cambia tu contraseña de Mi Producto');

    // El enlace redirige a la web con el token.
    const link = new URL(lastLinkTo(email, 'reset_password'));
    const redirect = await call('GET', link.pathname + link.search);
    expect(redirect.status).toBe(302);
    const token = new URL(redirect.res.headers.get('location')!).searchParams.get('token');
    expect(token).toBeTruthy();

    const reset = await call('POST', '/api/auth/reset-password', {
      body: { token, newPassword: 'OtraContraseña456!' },
    });
    expect(reset.status).toBe(200);
    await expect(signIn(email, PASSWORD)).rejects.toThrow();
    await expect(signIn(email, 'OtraContraseña456!')).resolves.toHaveProperty('cookie');
  });

  it('bloquea formularios enviados desde otro sitio (CSRF)', async () => {
    // Un JSON de otro sitio ya lo frena el navegador (pide permiso CORS y no lo damos);
    // lo que sí podría llegar es un formulario simple, y ese se rechaza.
    const res = await app.request(
      '/api/businesses',
      {
        method: 'POST',
        headers: {
          Origin: 'https://sitio-malo.example',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'name=X',
      },
      env,
    );
    expect(res.status).toBe(403);
  });
});
