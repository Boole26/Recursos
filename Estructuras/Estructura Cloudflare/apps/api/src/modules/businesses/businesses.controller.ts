import type { CreateBusinessInput, UpdateBusinessInput } from '@app/shared';
import type { Context } from 'hono';
import type { AppEnv } from '../../config/bindings';
import * as service from './businesses.service';

export const create = async (c: Context<AppEnv>, input: CreateBusinessInput) =>
  c.json(await service.createBusiness(c.var.db, c.var.user.id, input), 201);

export const listMine = async (c: Context<AppEnv>) =>
  c.json(await service.listMyBusinesses(c.var.db, c.var.user.id));

export const current = async (c: Context<AppEnv>) =>
  c.json({ business: await service.getBusiness(c.var.db, c.var.businessId), role: c.var.role });

export const update = async (c: Context<AppEnv>, input: UpdateBusinessInput) =>
  c.json(await service.updateBusiness(c.var.db, c.var.businessId, input));
