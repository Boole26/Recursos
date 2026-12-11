// /api/businesses/current/members — el equipo del negocio activo.
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { validate } from '../../middlewares/validate';
import * as controller from './members.controller';
import { idParamSchema, updateMemberRoleSchema } from './members.validator';

export const membersRoutes = new Hono<AppEnv>()
  .get('/', (c) => controller.list(c))
  .patch('/:id', validate('param', idParamSchema), validate('json', updateMemberRoleSchema), (c) =>
    controller.changeRole(c, c.req.valid('param').id, c.req.valid('json')),
  )
  .delete('/:id', validate('param', idParamSchema), (c) =>
    controller.remove(c, c.req.valid('param').id),
  );
