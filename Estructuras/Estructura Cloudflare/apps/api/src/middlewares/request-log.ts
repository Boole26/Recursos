// Una línea de log por petición: método, ruta, status, duración y negocio. Sin datos personales.
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../config/bindings';
import { log } from '../utils/log';

export const requestLog = createMiddleware<AppEnv>(async (c, next) => {
  const start = Date.now();
  await next();
  log(c.res.status >= 500 ? 'error' : 'info', 'request', {
    requestId: c.var.requestId,
    method: c.req.method,
    path: c.req.routePath ?? c.req.path,
    status: c.res.status,
    ms: Date.now() - start,
    businessId: c.var.businessId,
    userId: c.var.user?.id,
  });
});
