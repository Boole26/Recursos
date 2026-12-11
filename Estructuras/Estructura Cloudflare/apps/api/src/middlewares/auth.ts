// requireUser: la petición debe traer una sesión válida (cookie de Better Auth).
// Pone en el contexto `user` y `session`.
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../config/bindings';
import { AppError } from '../utils/errors';

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const data = await c.var.auth.api.getSession({ headers: c.req.raw.headers });
  if (!data) throw new AppError('unauthorized', 'Sesión requerida');
  c.set('user', data.user);
  c.set('session', data.session);
  await next();
});
