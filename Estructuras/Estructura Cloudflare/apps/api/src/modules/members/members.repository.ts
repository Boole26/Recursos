// Acceso a business_members. Toda consulta de un negocio filtra por business_id.
import type { Role } from '@app/shared';
import { and, asc, eq } from 'drizzle-orm';
import type { Executor } from '../../db/client';
import { businessMembers, businesses, users } from '../../db/schema';

export async function findMembership(db: Executor, businessId: string, userId: string) {
  const [row] = await db
    .select({ id: businessMembers.id, role: businessMembers.role })
    .from(businessMembers)
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function listMembershipsOfUser(db: Executor, userId: string) {
  return db
    .select({ business: businesses, role: businessMembers.role })
    .from(businessMembers)
    .innerJoin(businesses, eq(businesses.id, businessMembers.businessId))
    .where(eq(businessMembers.userId, userId))
    .orderBy(asc(businesses.name));
}

const memberColumns = {
  id: businessMembers.id,
  userId: businessMembers.userId,
  role: businessMembers.role,
  joinedAt: businessMembers.createdAt,
  name: users.name,
  email: users.email,
};

export async function listMembers(db: Executor, businessId: string) {
  return db
    .select(memberColumns)
    .from(businessMembers)
    .innerJoin(users, eq(users.id, businessMembers.userId))
    .where(eq(businessMembers.businessId, businessId))
    .orderBy(asc(businessMembers.createdAt));
}

export async function findMember(db: Executor, businessId: string, memberId: string) {
  const [row] = await db
    .select(memberColumns)
    .from(businessMembers)
    .innerJoin(users, eq(users.id, businessMembers.userId))
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.id, memberId)))
    .limit(1);
  return row ?? null;
}

/**
 * Dueños del negocio, bloqueados hasta el fin de la transacción (FOR UPDATE), para que
 * dos cambios al mismo tiempo no dejen el negocio sin dueño.
 */
export async function lockOwners(db: Executor, businessId: string) {
  return db
    .select({ id: businessMembers.id })
    .from(businessMembers)
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.role, 'owner')))
    .for('update');
}

export async function insertMember(
  db: Executor,
  values: { businessId: string; userId: string; role: Role },
) {
  const [row] = await db.insert(businessMembers).values(values).returning();
  return row!;
}

export async function updateMemberRole(
  db: Executor,
  businessId: string,
  memberId: string,
  role: Role,
) {
  await db
    .update(businessMembers)
    .set({ role })
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.id, memberId)));
}

export async function deleteMember(db: Executor, businessId: string, memberId: string) {
  await db
    .delete(businessMembers)
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.id, memberId)));
}

/** ¿Ya hay alguien con este correo en el negocio? */
export async function isEmailMember(db: Executor, businessId: string, email: string) {
  const [row] = await db
    .select({ id: businessMembers.id })
    .from(businessMembers)
    .innerJoin(users, eq(users.id, businessMembers.userId))
    .where(and(eq(businessMembers.businessId, businessId), eq(users.email, email)))
    .limit(1);
  return !!row;
}
