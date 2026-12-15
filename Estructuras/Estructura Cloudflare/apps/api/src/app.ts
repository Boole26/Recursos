// App Hono: middlewares comunes y rutas /api/*. Lo que no es /api lo sirve Cloudflare
// directo desde apps/web/dist (ver "assets" en wrangler.jsonc).
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { csrf } from 'hono/csrf';
import { secureHeaders } from 'hono/secure-headers';
import type { AppEnv } from './config/bindings';
import { requireUser } from './middlewares/auth';
import { context, type DbOpener } from './middlewares/context';
import { errorHandler } from './middlewares/error';
import { notFoundHandler } from './middlewares/not-found';
import { byIp, byUser, rateLimit } from './middlewares/rate-limit';
import { requestLog } from './middlewares/request-log';
import { AppError } from './utils/errors';
import { authRoutes } from './modules/auth/auth.routes';
import { businessesRoutes } from './modules/businesses/businesses.routes';
import { publicInvitationsRoutes } from './modules/invitations/invitations.routes';
import { systemRoutes } from './modules/system/system.routes';
import { usersRoutes } from './modules/users/users.routes';

/**
 * Tamaño máximo del cuerpo de una petición: 100 KB. TODO(plantilla): ajústalo a lo más grande
 * que reciba tu producto (por ejemplo, un formulario público con varias respuestas).
 * Se revisa antes de leer el cuerpo: uno enorme no gasta CPU ni memoria del Worker.
 */
export const MAX_BODY_BYTES = 100 * 1024;

export interface CreateAppOptions {
  /** Cómo abrir la base. Por defecto, Hyperdrive. Las pruebas pasan su propia conexión. */
  openDb?: DbOpener;
}

export function createApp(options: CreateAppOptions = {}) {
  const api = new Hono<AppEnv>();

  api.use(context(options.openDb));
  api.use(requestLog);
  // Límite por IP antes de cualquier ruta: las públicas (invitaciones, auth) consultan la base
  // con datos que manda quien llama. Ver middlewares/rate-limit.ts.
  api.use(rateLimit('API_RATE_LIMITER', byIp));
  api.use(
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: () => {
        throw new AppError('payload_too_large', 'El cuerpo de la petición es demasiado grande');
      },
    }),
  );
  api.use(secureHeaders());
  // Toda petición que cambia algo debe venir de la propia app (cookies + mismo origen).
  api.use((c, next) => csrf({ origin: c.var.config.appUrl })(c, next));

  api.route('/', systemRoutes);
  api.route('/auth', authRoutes);
  api.route('/invitations', publicInvitationsRoutes);

  // Desde aquí todo pide sesión.
  api.use('*', requireUser, rateLimit('API_RATE_LIMITER', byUser));
  api.route('/me', usersRoutes);
  api.route('/businesses', businessesRoutes);

  const app = new Hono<AppEnv>();
  app.route('/api', api);
  app.notFound(notFoundHandler);
  app.onError(errorHandler);
  return app;
}
