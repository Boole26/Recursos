// Reglas del equipo de un negocio.
// - Solo un dueño cambia roles.
// - Dueño quita a cualquiera; administrador quita miembros; cualquiera puede salirse.
// - Nunca puede quedar un negocio sin dueño.
import type { MemberDto, Role } from '@app/shared';
import type { Db } from '../../db/client';
import { AppError, notFound } from '../../utils/errors';
import { toMemberDto } from './members.model';
import * as repo from './members.repository';

interface Actor {
  userId: string;
  businessId: string;
  role: Role;
}

export async function listMembers(db: Db, businessId: string): Promise<MemberDto[]> {
  return (await repo.listMembers(db, businessId)).map(toMemberDto);
}

export async function changeRole(
  db: Db,
  actor: Actor,
  memberId: string,
  role: Role,
): Promise<MemberDto> {
  if (actor.role !== 'owner') throw new AppError('forbidden', 'Solo un dueño cambia roles');
  return db.transaction(async (tx) => {
    const member = await repo.findMember(tx, actor.businessId, memberId);
    if (!member) throw notFound('miembro');
    if (member.role === 'owner' && role !== 'owner') {
      if ((await repo.lockOwners(tx, actor.businessId)).length <= 1)
        throw new AppError('last_owner');
    }
    await repo.updateMemberRole(tx, actor.businessId, memberId, role);
    return toMemberDto({ ...member, role });
  });
}

export async function removeMember(db: Db, actor: Actor, memberId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const member = await repo.findMember(tx, actor.businessId, memberId);
    if (!member) throw notFound('miembro');

    const isSelf = member.userId === actor.userId;
    const allowed =
      isSelf || actor.role === 'owner' || (actor.role === 'admin' && member.role === 'member');
    if (!allowed) throw new AppError('forbidden', 'Tu rol no permite quitar a esta persona');

    if (member.role === 'owner' && (await repo.lockOwners(tx, actor.businessId)).length <= 1) {
      throw new AppError('last_owner');
    }
    await repo.deleteMember(tx, actor.businessId, memberId);
  });
}
