import type { Role } from '@app/shared';
import { and, desc, eq, gt, lt } from 'drizzle-orm';
import type { Executor } from '../../db/client';
import { businessInvitations, businesses, users } from '../../db/schema';

export type InvitationRow = typeof businessInvitations.$inferSelect;

export async function insertInvitation(
  db: Executor,
  values: {
    businessId: string;
    email: string;
    role: Role;
    tokenHash: string;
    invitedBy: string;
    expiresAt: Date;
  },
) {
  const [row] = await db.insert(businessInvitations).values(values).returning();
  return row!;
}

/** Invitaciones pendientes y vigentes del negocio, con el nombre de quien invitó. */
export async function listPending(db: Executor, businessId: string, now: Date) {
  return db
    .select({ invitation: businessInvitations, invitedByName: users.name })
    .from(businessInvitations)
    .leftJoin(users, eq(users.id, businessInvitations.invitedBy))
    .where(
      and(
        eq(businessInvitations.businessId, businessId),
        eq(businessInvitations.status, 'pending'),
        gt(businessInvitations.expiresAt, now),
      ),
    )
    .orderBy(desc(businessInvitations.createdAt));
}

/** Anula las invitaciones pendientes previas al mismo correo (al reenviar, vale la última). */
export async function revokePendingForEmail(db: Executor, businessId: string, email: string) {
  await db
    .update(businessInvitations)
    .set({ status: 'revoked' })
    .where(
      and(
        eq(businessInvitations.businessId, businessId),
        eq(businessInvitations.email, email),
        eq(businessInvitations.status, 'pending'),
      ),
    );
}

export async function revokeInvitation(db: Executor, businessId: string, id: string) {
  const [row] = await db
    .update(businessInvitations)
    .set({ status: 'revoked' })
    .where(
      and(
        eq(businessInvitations.businessId, businessId),
        eq(businessInvitations.id, id),
        eq(businessInvitations.status, 'pending'),
      ),
    )
    .returning({ id: businessInvitations.id });
  return !!row;
}

/** Busca por el hash del token del enlace. Es la única consulta sin business_id: el token es la llave. */
export async function findByTokenHash(db: Executor, tokenHash: string, forUpdate = false) {
  const q = db
    .select({
      invitation: businessInvitations,
      businessName: businesses.name,
      invitedByName: users.name,
    })
    .from(businessInvitations)
    .innerJoin(businesses, eq(businesses.id, businessInvitations.businessId))
    .leftJoin(users, eq(users.id, businessInvitations.invitedBy))
    .where(eq(businessInvitations.tokenHash, tokenHash))
    .limit(1);
  const [row] = await (forUpdate ? q.for('update', { of: businessInvitations }) : q);
  return row ?? null;
}

export async function markAccepted(db: Executor, id: string, userId: string, now: Date) {
  await db
    .update(businessInvitations)
    .set({ status: 'accepted', acceptedBy: userId, acceptedAt: now })
    .where(eq(businessInvitations.id, id));
}

/** Para el cron diario: pasa a "expired" las pendientes vencidas. */
export async function expireOld(db: Executor, now: Date) {
  const rows = await db
    .update(businessInvitations)
    .set({ status: 'expired' })
    .where(and(eq(businessInvitations.status, 'pending'), lt(businessInvitations.expiresAt, now)))
    .returning({ id: businessInvitations.id });
  return rows.length;
}
