import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { businessInvitations } from '../../src/db/schema';
import { dailyCleanup } from '../../src/jobs/cron/daily-cleanup';
import {
  call,
  createBusiness,
  db,
  lastLinkTo,
  outbox,
  signUpVerified,
  uniqueEmail,
  type Session,
} from '../helpers';

const tokenFrom = (link: string) => new URL(link).pathname.split('/').pop()!;

async function invite(session: Session, businessId: string, email: string, role = 'member') {
  const r = await call('POST', '/api/businesses/current/invitations', {
    session,
    businessId,
    body: { email, role },
  });
  return { ...r, token: r.status === 201 ? tokenFrom(lastLinkTo(email, 'invitation')) : '' };
}

describe('equipo: invitaciones', () => {
  it('el dueño invita, la persona ve la invitación y la acepta', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session, 'Tacos Lupita');
    const betoEmail = uniqueEmail('beto');

    const inv = await invite(ana.session, biz, betoEmail, 'admin');
    expect(inv.status).toBe(201);
    expect(inv.json).toMatchObject({ email: betoEmail, role: 'admin', status: 'pending' });
    const mail = outbox.findLast((m) => m.to === betoEmail);
    expect(mail?.subject).toBe('Ana te invitó a Tacos Lupita en Mi Producto');
    expect(mail?.text).toContain('/invite/');

    // La vista previa es pública y no expone datos de más.
    const preview = await call('GET', `/api/invitations/${inv.token}`);
    expect(preview.status).toBe(200);
    expect(preview.json).toEqual({
      businessName: 'Tacos Lupita',
      email: betoEmail,
      role: 'admin',
      status: 'pending',
      invitedByName: 'Ana',
      expiresAt: expect.any(String),
    });

    // Para aceptar hace falta sesión.
    expect((await call('POST', `/api/invitations/${inv.token}/accept`)).status).toBe(401);

    const beto = await signUpVerified('Beto', betoEmail);
    const accept = await call('POST', `/api/invitations/${inv.token}/accept`, {
      session: beto.session,
    });
    expect(accept.status).toBe(200);
    expect(accept.json).toMatchObject({ role: 'admin', business: { id: biz } });

    const members = await call('GET', '/api/businesses/current/members', {
      session: ana.session,
      businessId: biz,
    });
    expect(members.json.map((m: { role: string }) => m.role)).toEqual(['owner', 'admin']);

    // Ya no sirve dos veces ni aparece como pendiente.
    const again = await call('POST', `/api/invitations/${inv.token}/accept`, {
      session: beto.session,
    });
    expect(again.status).toBe(410);
    const pending = await call('GET', '/api/businesses/current/invitations', {
      session: ana.session,
      businessId: biz,
    });
    expect(pending.json).toEqual([]);
  });

  it('no deja aceptar una invitación con otro correo', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session);
    const inv = await invite(ana.session, biz, uniqueEmail('beto'));
    const carla = await signUpVerified('Carla');
    const r = await call('POST', `/api/invitations/${inv.token}/accept`, {
      session: carla.session,
    });
    expect(r.status).toBe(403);
    expect(r.json.error.code).toBe('invitation_email_mismatch');
  });

  it('una invitación anulada o reenviada deja de servir', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session);
    const email = uniqueEmail('beto');
    const first = await invite(ana.session, biz, email);
    const second = await invite(ana.session, biz, email);
    expect((await call('GET', `/api/invitations/${first.token}`)).json.status).toBe('revoked');

    const del = await call('DELETE', `/api/businesses/current/invitations/${second.json.id}`, {
      session: ana.session,
      businessId: biz,
    });
    expect(del.status).toBe(204);
    const beto = await signUpVerified('Beto', email);
    const r = await call('POST', `/api/invitations/${second.token}/accept`, {
      session: beto.session,
    });
    expect(r.status).toBe(410);
  });

  it('no invita a alguien que ya está en el equipo', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session);
    const r = await invite(ana.session, biz, ana.email);
    expect(r.status).toBe(409);
    expect(r.json.error.code).toBe('already_member');
  });

  it('el cron marca como vencidas las invitaciones viejas', async () => {
    const ana = await signUpVerified('Ana');
    const biz = await createBusiness(ana.session);
    const inv = await invite(ana.session, biz, uniqueEmail('beto'));
    await db
      .update(businessInvitations)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(businessInvitations.id, inv.json.id));
    expect((await call('GET', `/api/invitations/${inv.token}`)).json.status).toBe('expired');
    const result = await dailyCleanup(db);
    expect(result.expiredInvitations).toBeGreaterThanOrEqual(1);
    const [row] = await db
      .select()
      .from(businessInvitations)
      .where(eq(businessInvitations.id, inv.json.id));
    expect(row?.status).toBe('expired');
  });
});

describe('equipo: roles y permisos', () => {
  async function team() {
    const owner = await signUpVerified('Dueña');
    const biz = await createBusiness(owner.session);
    const join = async (name: string, role: string) => {
      const email = uniqueEmail(name);
      const inv = await invite(owner.session, biz, email, role);
      const person = await signUpVerified(name, email);
      await call('POST', `/api/invitations/${inv.token}/accept`, { session: person.session });
      return person;
    };
    const admin = await join('admin', 'admin');
    const member = await join('miembro', 'member');
    const list = await call('GET', '/api/businesses/current/members', {
      session: owner.session,
      businessId: biz,
    });
    const idOf = (userId: string) =>
      list.json.find((m: { userId: string }) => m.userId === userId).id as string;
    return { biz, owner, admin, member, idOf };
  }

  it('un miembro no administra el equipo ni el negocio', async () => {
    const t = await team();
    const as = { session: t.member.session, businessId: t.biz };
    expect((await call('GET', '/api/businesses/current/invitations', as)).status).toBe(403);
    expect(
      (await call('PATCH', '/api/businesses/current', { ...as, body: { name: 'Nuevo' } })).status,
    ).toBe(403);
    expect(
      (await call('DELETE', `/api/businesses/current/members/${t.idOf(t.admin.userId)}`, as))
        .status,
    ).toBe(403);
    // Pero sí puede ver el negocio y el equipo.
    expect((await call('GET', '/api/businesses/current', as)).json.role).toBe('member');
    expect((await call('GET', '/api/businesses/current/members', as)).status).toBe(200);
  });

  it('solo un dueño cambia roles; un administrador no puede invitar dueños', async () => {
    const t = await team();
    const asAdmin = { session: t.admin.session, businessId: t.biz };
    const patch = await call(
      'PATCH',
      `/api/businesses/current/members/${t.idOf(t.member.userId)}`,
      {
        ...asAdmin,
        body: { role: 'admin' },
      },
    );
    expect(patch.status).toBe(403);
    expect((await invite(t.admin.session, t.biz, uniqueEmail('x'), 'owner')).status).toBe(403);
    expect((await invite(t.admin.session, t.biz, uniqueEmail('y'), 'member')).status).toBe(201);

    const byOwner = await call(
      'PATCH',
      `/api/businesses/current/members/${t.idOf(t.member.userId)}`,
      { session: t.owner.session, businessId: t.biz, body: { role: 'admin' } },
    );
    expect(byOwner.status).toBe(200);
    expect(byOwner.json.role).toBe('admin');
  });

  it('un administrador quita miembros pero no a la dueña', async () => {
    const t = await team();
    const asAdmin = { session: t.admin.session, businessId: t.biz };
    expect(
      (await call('DELETE', `/api/businesses/current/members/${t.idOf(t.owner.userId)}`, asAdmin))
        .status,
    ).toBe(403);
    expect(
      (await call('DELETE', `/api/businesses/current/members/${t.idOf(t.member.userId)}`, asAdmin))
        .status,
    ).toBe(204);
  });

  it('el negocio nunca se queda sin dueño', async () => {
    const t = await team();
    const asOwner = { session: t.owner.session, businessId: t.biz };
    const ownerId = t.idOf(t.owner.userId);
    const demote = await call('PATCH', `/api/businesses/current/members/${ownerId}`, {
      ...asOwner,
      body: { role: 'admin' },
    });
    expect(demote.status).toBe(409);
    expect(demote.json.error.code).toBe('last_owner');
    expect(
      (await call('DELETE', `/api/businesses/current/members/${ownerId}`, asOwner)).status,
    ).toBe(409);

    // Con un segundo dueño, ya puede salirse.
    await call('PATCH', `/api/businesses/current/members/${t.idOf(t.admin.userId)}`, {
      ...asOwner,
      body: { role: 'owner' },
    });
    expect(
      (await call('DELETE', `/api/businesses/current/members/${ownerId}`, asOwner)).status,
    ).toBe(204);
  });

  it('cualquiera puede salirse del equipo', async () => {
    const t = await team();
    const r = await call('DELETE', `/api/businesses/current/members/${t.idOf(t.member.userId)}`, {
      session: t.member.session,
      businessId: t.biz,
    });
    expect(r.status).toBe(204);
    const after = await call('GET', '/api/businesses/current', {
      session: t.member.session,
      businessId: t.biz,
    });
    expect(after.status).toBe(403);
  });
});
