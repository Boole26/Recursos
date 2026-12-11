// /api/me — la persona con sesión.
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { validate } from '../../middlewares/validate';
import * as controller from './users.controller';
import { updateProfileSchema } from './users.validator';

export const usersRoutes = new Hono<AppEnv>()
  .get('/', (c) => controller.me(c))
  .patch('/', validate('json', updateProfileSchema), (c) =>
    controller.updateMe(c, c.req.valid('json')),
  );
