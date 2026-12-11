import { describe, expect, it } from 'vitest';
import { call, createBusiness, signUpVerified } from '../helpers';

describe('negocios', () => {
  it('quien crea el negocio queda como dueño y lo ve en su lista', async () => {
    const ana = await signUpVerified('Ana');
    const r = await call('POST', '/api/businesses', {
      session: ana.session,
      body: { name: '  Tacos Lupita  ', language: 'es', timezone: 'America/Chicago' },
    });
    expect(r.status).toBe(201);
    expect(r.json.membership).toMatchObject({
      role: 'owner',
      business: { name: 'Tacos Lupita', language: 'es', timezone: 'America/Chicago' },
    });
    // La respuesta ya trae "yo" actualizado: la web no tiene que pedir nada más.
    expect(r.json.me.memberships).toHaveLength(1);

    const me = await call('GET', '/api/me', { session: ana.session });
    expect(me.json.memberships).toHaveLength(1);
  });

  it('el idioma del primer negocio queda como idioma de la cuenta, en la misma operación', async () => {
    const ana = await signUpVerified('Ana', undefined, 'en');
    const first = await call('POST', '/api/businesses', {
      session: ana.session,
      body: { name: 'Primero', language: 'es' },
    });
    expect(first.json.me.user.locale).toBe('es');

    // Un segundo negocio no cambia el idioma de la cuenta.
    const second = await call('POST', '/api/businesses', {
      session: ana.session,
      body: { name: 'Segundo', language: 'en' },
    });
    expect(second.json.me.user.locale).toBe('es');
    expect(second.json.me.memberships).toHaveLength(2);
  });

  it('valida los datos y responde los campos con error', async () => {
    const ana = await signUpVerified('Ana');
    const r = await call('POST', '/api/businesses', {
      session: ana.session,
      body: { name: 'X', timezone: 'Marte/Base' },
    });
    expect(r.status).toBe(422);
    expect(r.json.error.code).toBe('validation_error');
    expect(Object.keys(r.json.error.fields)).toEqual(expect.arrayContaining(['name', 'timezone']));
  });

  it('pide el negocio activo en X-Business-Id', async () => {
    const ana = await signUpVerified('Ana');
    const r = await call('GET', '/api/businesses/current', { session: ana.session });
    expect(r.status).toBe(400);
    expect(r.json.error.code).toBe('business_required');
  });

  it('el dueño edita su negocio', async () => {
    const ana = await signUpVerified('Ana');
    const id = await createBusiness(ana.session);
    const r = await call('PATCH', '/api/businesses/current', {
      session: ana.session,
      businessId: id,
      body: { name: 'Tacos Lupita 2', language: 'en' },
    });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ name: 'Tacos Lupita 2', language: 'en' });
  });
});

describe('aislamiento entre negocios', () => {
  it('nadie ve ni toca un negocio al que no pertenece', async () => {
    const ana = await signUpVerified('Ana');
    const beto = await signUpVerified('Beto');
    const anaBiz = await createBusiness(ana.session, 'Negocio de Ana');
    await createBusiness(beto.session, 'Negocio de Beto');

    const asBeto = { session: beto.session, businessId: anaBiz };
    const attempts = [
      await call('GET', '/api/businesses/current', asBeto),
      await call('PATCH', '/api/businesses/current', { ...asBeto, body: { name: 'Mío' } }),
      await call('GET', '/api/businesses/current/members', asBeto),
      await call('GET', '/api/businesses/current/invitations', asBeto),
      await call('POST', '/api/businesses/current/invitations', {
        ...asBeto,
        body: { email: 'intruso@ejemplo.test' },
      }),
    ];
    for (const r of attempts) {
      expect(r.status).toBe(403);
      expect(r.json.error.code).toBe('forbidden');
    }

    // Un negocio inexistente responde igual (no revelamos qué existe).
    const ghost = await call('GET', '/api/businesses/current', {
      session: beto.session,
      businessId: '00000000-0000-4000-8000-000000000000',
    });
    expect(ghost.status).toBe(403);

    // Y Beto solo ve su propio negocio.
    const list = await call('GET', '/api/businesses', { session: beto.session });
    expect(list.json.map((m: { business: { name: string } }) => m.business.name)).toEqual([
      'Negocio de Beto',
    ]);
  });
});
