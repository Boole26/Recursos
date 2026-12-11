// Límite de peticiones con el Rate Limiting de Cloudflare (bindings en wrangler.jsonc).
//
// Dos niveles:
// - Por IP, al inicio de todo /api (app.ts): antes de leer la base con algo que manda quien
//   llama (una llave, un token, una cookie). Ninguna ruta pública queda sin límite.
// - Por identidad, después de autenticar: la persona (requireUser) o la llave del formulario.
//   La clave nunca sale de un dato sin comprobar: si no, basta cambiarlo para esquivar el límite.
//
// Si falta el binding, la petición falla con 500 (configuración incompleta), igual que
// readConfig: una API sin límite no puede quedar abierta en silencio. Las pruebas pasan uno
// en memoria (tests/helpers.ts).
import type { Context } from 'hono';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../config/bindings';
import { AppError } from '../utils/errors';

type LimiterName = 'AUTH_RATE_LIMITER' | 'API_RATE_LIMITER';
type KeyOf = (c: Context<AppEnv>) => string;

/** La IP que ve Cloudflare. Fuera de Cloudflare (pruebas, `pnpm dev` sin encabezado), "local". */
export const byIp: KeyOf = (c) => `ip:${c.req.header('cf-connecting-ip') ?? 'local'}`;

/** La persona con sesión (solo después de requireUser). */
export const byUser: KeyOf = (c) => `user:${c.var.user.id}`;

export const rateLimit = (binding: LimiterName, keyOf: KeyOf) =>
  createMiddleware<AppEnv>(async (c, next) => {
    const limiter = c.env[binding] as RateLimit | undefined;
    if (!limiter) throw new Error(`Configuración incompleta del Worker: falta ${binding}`);
    const { success } = await limiter.limit({ key: `${binding}:${keyOf(c)}` });
    if (!success) throw new AppError('rate_limited', 'Demasiadas peticiones');
    await next();
  });
