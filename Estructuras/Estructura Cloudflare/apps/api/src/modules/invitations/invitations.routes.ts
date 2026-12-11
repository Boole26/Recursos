import { MANAGER_ROLES } from '@app/shared';
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { requireUser } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/business';
import { validate } from '../../middlewares/validate';
import * as controller from './invitations.controller';
import { idParamSchema, inviteMemberSchema, tokenParamSchema } from './invitations.validator';

/** /api/businesses/current/invitations — dentro del negocio activo (dueños y administradores). */
export const invitationsRoutes = new Hono<AppEnv>()
  .use(requireRole(...MANAGER_ROLES))
  .get('/', (c) => controller.list(c))
  .post('/', validate('json', inviteMemberSchema), (c) => controller.create(c, c.req.valid('json')))
  .delete('/:id', validate('param', idParamSchema), (c) =>
    controller.revoke(c, c.req.valid('param').id),
  );

/** /api/invitations/:token — el enlace del correo. Ver es público; aceptar pide sesión. */
export const publicInvitationsRoutes = new Hono<AppEnv>()
  .get('/:token', validate('param', tokenParamSchema), (c) =>
    controller.preview(c, c.req.valid('param').token),
  )
  .post('/:token/accept', requireUser, validate('param', tokenParamSchema), (c) =>
    controller.accept(c, c.req.valid('param').token),
  );
