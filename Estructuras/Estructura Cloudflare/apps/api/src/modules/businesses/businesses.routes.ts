// /api/businesses — mis negocios y el negocio activo (encabezado X-Business-Id).
import { MANAGER_ROLES } from '@app/shared';
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { requireBusiness, requireRole } from '../../middlewares/business';
import { validate } from '../../middlewares/validate';
import { invitationsRoutes } from '../invitations/invitations.routes';
import { membersRoutes } from '../members/members.routes';
import * as controller from './businesses.controller';
import { createBusinessSchema, updateBusinessSchema } from './businesses.validator';

const current = new Hono<AppEnv>()
  .use(requireBusiness)
  .get('/', (c) => controller.current(c))
  .patch('/', requireRole(...MANAGER_ROLES), validate('json', updateBusinessSchema), (c) =>
    controller.update(c, c.req.valid('json')),
  )
  .route('/members', membersRoutes)
  .route('/invitations', invitationsRoutes);

export const businessesRoutes = new Hono<AppEnv>()
  .get('/', (c) => controller.listMine(c))
  .post('/', validate('json', createBusinessSchema), (c) =>
    controller.create(c, c.req.valid('json')),
  )
  .route('/current', current);
