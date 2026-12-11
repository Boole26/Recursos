import type { UpdateMemberRoleInput } from '@app/shared';
import type { Context } from 'hono';
import type { AppEnv } from '../../config/bindings';
import * as service from './members.service';

const actorOf = (c: Context<AppEnv>) => ({
  userId: c.var.user.id,
  businessId: c.var.businessId,
  role: c.var.role,
});

export const list = async (c: Context<AppEnv>) =>
  c.json(await service.listMembers(c.var.db, c.var.businessId));

export const changeRole = async (c: Context<AppEnv>, id: string, input: UpdateMemberRoleInput) =>
  c.json(await service.changeRole(c.var.db, actorOf(c), id, input.role));

export const remove = async (c: Context<AppEnv>, id: string) => {
  await service.removeMember(c.var.db, actorOf(c), id);
  return c.body(null, 204);
};
