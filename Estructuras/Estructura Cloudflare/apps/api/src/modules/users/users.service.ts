// La persona con sesión: sus datos y los negocios a los que pertenece.
import type { MeDto, UpdateProfileInput, UserDto } from '@app/shared';
import type { Db } from '../../db/client';
import { notFound } from '../../utils/errors';
import { listMyBusinesses } from '../businesses/businesses.service';
import { toUserDto } from './users.model';
import * as repo from './users.repository';

export async function getMe(db: Db, userId: string): Promise<MeDto> {
  const user = await repo.findUser(db, userId);
  if (!user) throw notFound('usuario');
  return { user: toUserDto(user), memberships: await listMyBusinesses(db, userId) };
}

export async function updateProfile(
  db: Db,
  userId: string,
  input: UpdateProfileInput,
): Promise<UserDto> {
  const user = await repo.updateUser(db, userId, input);
  if (!user) throw notFound('usuario');
  return toUserDto(user);
}
