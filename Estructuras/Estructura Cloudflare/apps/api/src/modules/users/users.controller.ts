import type { UpdateProfileInput } from '@app/shared';
import type { Context } from 'hono';
import type { AppEnv } from '../../config/bindings';
import * as service from './users.service';

export const me = async (c: Context<AppEnv>) =>
  c.json(await service.getMe(c.var.db, c.var.user.id));

export const updateMe = async (c: Context<AppEnv>, input: UpdateProfileInput) =>
  c.json(await service.updateProfile(c.var.db, c.var.user.id, input));
