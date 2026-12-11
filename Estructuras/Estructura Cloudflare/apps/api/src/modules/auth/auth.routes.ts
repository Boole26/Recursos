// /api/auth/* → Better Auth. Aquí solo ponemos el límite de intentos en las rutas sensibles.
// El módulo auth no tiene controller/repository/model propios: esas piezas las da Better Auth
// (ver docs/architecture.md → "Módulo auth").
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { byIp, rateLimit } from '../../middlewares/rate-limit';

/** Rutas que reciben contraseñas o mandan correos: máximo 10 por minuto por IP. */
const SENSITIVE = [
  '/sign-in/*',
  '/sign-up/*',
  '/request-password-reset',
  '/reset-password',
  '/send-verification-email',
  '/change-password',
];

export const authRoutes = new Hono<AppEnv>();

for (const path of SENSITIVE) authRoutes.use(path, rateLimit('AUTH_RATE_LIMITER', byIp));

authRoutes.on(['GET', 'POST'], '/*', (c) => c.var.auth.handler(c.req.raw));
