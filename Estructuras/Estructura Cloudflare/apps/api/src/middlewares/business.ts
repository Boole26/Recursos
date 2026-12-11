// requireBusiness: la web manda el negocio activo en el encabezado X-Business-Id.
// Aquí se comprueba que la persona pertenece a ese negocio y se guardan `businessId` y `role`.
// Desde este punto, cada repositorio filtra por c.var.businessId: un negocio nunca ve datos de otro.
import { BUSINESS_HEADER, uuidSchema, type Role } from '@app/shared';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../config/bindings';
import { findMembership } from '../modules/members/members.repository';
import { AppError } from '../utils/errors';

export const requireBusiness = createMiddleware<AppEnv>(async (c, next) => {
  const raw = c.req.header(BUSINESS_HEADER);
  const parsed = uuidSchema.safeParse(raw);
  if (!parsed.success) throw new AppError('business_required', `Falta ${BUSINESS_HEADER}`);

  const membership = await findMembership(c.var.db, parsed.data, c.var.user.id);
  // Mismo error si el negocio no existe o si no es tuyo: no revelamos qué negocios existen.
  if (!membership) throw new AppError('forbidden', 'No perteneces a este negocio');

  c.set('businessId', parsed.data);
  c.set('role', membership.role);
  await next();
});

/** Solo deja pasar a los roles indicados (después de requireBusiness). */
export const requireRole = (...roles: Role[]) =>
  createMiddleware<AppEnv>(async (c, next) => {
    if (!roles.includes(c.var.role))
      throw new AppError('forbidden', 'Tu rol no permite esta acción');
    await next();
  });
