// Negocios: crear (quien lo crea queda como dueño), ver los míos, ver y editar el activo.
import type {
  BusinessDto,
  CreateBusinessInput,
  CreateBusinessResultDto,
  MembershipDto,
  UpdateBusinessInput,
} from '@app/shared';
import { createBusinessSchema } from '@app/shared';
import type { Db } from '../../db/client';
import { notFound } from '../../utils/errors';
import { insertMember, listMembershipsOfUser } from '../members/members.repository';
import { toUserDto } from '../users/users.model';
import { findUser, updateUser } from '../users/users.repository';
import { toBusinessDto, toMembershipDto } from './businesses.model';
import * as repo from './businesses.repository';

/**
 * Crea el negocio con la persona como dueña, en una sola transacción. Si es su primer
 * negocio, el idioma elegido también queda como idioma de su cuenta (app y correos):
 * o se guarda todo, o nada.
 */
export async function createBusiness(
  db: Db,
  userId: string,
  input: CreateBusinessInput,
): Promise<CreateBusinessResultDto> {
  const data = createBusinessSchema.parse(input);
  return db.transaction(async (tx) => {
    const isFirst = (await listMembershipsOfUser(tx, userId)).length === 0;
    const business = await repo.insertBusiness(tx, { ...data, createdBy: userId });
    await insertMember(tx, { businessId: business.id, userId, role: 'owner' });
    const user = isFirst
      ? await updateUser(tx, userId, { locale: data.language })
      : await findUser(tx, userId);
    if (!user) throw notFound('usuario');
    const memberships = (await listMembershipsOfUser(tx, userId)).map(toMembershipDto);
    return {
      membership: toMembershipDto({ business, role: 'owner' }),
      me: { user: toUserDto(user), memberships },
    };
  });
}

export async function listMyBusinesses(db: Db, userId: string): Promise<MembershipDto[]> {
  return (await listMembershipsOfUser(db, userId)).map(toMembershipDto);
}

export async function getBusiness(db: Db, businessId: string): Promise<BusinessDto> {
  const business = await repo.findBusiness(db, businessId);
  if (!business) throw notFound('negocio');
  return toBusinessDto(business);
}

export async function updateBusiness(
  db: Db,
  businessId: string,
  input: UpdateBusinessInput,
): Promise<BusinessDto> {
  const business = await repo.updateBusiness(db, businessId, input);
  if (!business) throw notFound('negocio');
  return toBusinessDto(business);
}
