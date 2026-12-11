import type { InviteMemberInput } from '@app/shared';
import type { Context } from 'hono';
import type { AppEnv } from '../../config/bindings';
import * as service from './invitations.service';

export const list = async (c: Context<AppEnv>) =>
  c.json(await service.listInvitations(c.var.db, c.var.businessId));

export const create = async (c: Context<AppEnv>, input: InviteMemberInput) =>
  c.json(
    await service.createInvitation(
      { db: c.var.db, mailer: c.var.mailer, config: c.var.config },
      {
        userId: c.var.user.id,
        userName: c.var.user.name,
        businessId: c.var.businessId,
        role: c.var.role,
      },
      input,
    ),
    201,
  );

export const revoke = async (c: Context<AppEnv>, id: string) => {
  await service.revokeInvitation(c.var.db, c.var.businessId, id);
  return c.body(null, 204);
};

export const preview = async (c: Context<AppEnv>, token: string) =>
  c.json(await service.previewInvitation(c.var.db, token));

export const accept = async (c: Context<AppEnv>, token: string) =>
  c.json(await service.acceptInvitation(c.var.db, c.var.user, token));
