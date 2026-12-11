// Utilidades de prueba: la app con una base de prueba, cuentas listas y peticiones con cookie.
import { BUSINESS_HEADER, type CreateBusinessResultDto } from '@app/shared';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { createApp } from '../src/app';
import type { Bindings } from '../src/config/bindings';
import * as schema from '../src/db/schema';
import { outbox } from '../src/integrations/email';

const url = process.env.TEST_DATABASE_URL ?? 'postgres://app:app@localhost:5432/app_test';
export const pool = new pg.Pool({ connectionString: url, max: 5 });
export const db = drizzle(pool, { schema, casing: 'snake_case' });

export const APP_URL = 'http://localhost:5173';

/**
 * Límite de peticiones en memoria con la misma forma que el de Cloudflare: cuenta por clave y
 * rechaza a partir de `max`. Las pruebas de límites usan uno chico (tests/integration/rate-limit).
 */
export function fakeRateLimiter(max: number): RateLimit {
  const hits = new Map<string, number>();
  return {
    async limit({ key }: { key: string }) {
      const n = (hits.get(key) ?? 0) + 1;
      hits.set(key, n);
      return { success: n <= max };
    },
  } as RateLimit;
}

export const env = {
  ENVIRONMENT: 'test',
  APP_URL,
  EMAIL_TRANSPORT: 'memory',
  EMAIL_FROM: 'Mi Producto <no-responder@correo.example.com>',
  EMAIL_REPLY_TO: 'info@example.com',
  BETTER_AUTH_SECRET: 'test-secret-0123456789abcdef0123456789abcdef',
  // Las demás pruebas no buscan el límite: uno que no se alcanza en una corrida.
  AUTH_RATE_LIMITER: fakeRateLimiter(Number.MAX_SAFE_INTEGER),
  API_RATE_LIMITER: fakeRateLimiter(Number.MAX_SAFE_INTEGER),
} as unknown as Bindings;

export const app = createApp({ openDb: () => ({ db, close: async () => {} }) });

export { outbox };

export interface Session {
  cookie: string;
}

/** Petición a la API como si viniera de la web (mismo origen), con sesión y negocio opcionales. */
export async function call(
  method: string,
  path: string,
  opts: { session?: Session; businessId?: string; body?: unknown; origin?: string } = {},
) {
  const headers: Record<string, string> = { Origin: opts.origin ?? APP_URL };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.session) headers.Cookie = opts.session.cookie;
  if (opts.businessId) headers[BUSINESS_HEADER] = opts.businessId;
  const res = await app.request(
    path,
    { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) },
    env,
  );
  const text = await res.text();
  let json: unknown = undefined;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    /* no es JSON (redirecciones) */
  }
  return { res, status: res.status, json: json as any }; // eslint-disable-line @typescript-eslint/no-explicit-any
}

/** Junta las cookies de una respuesta en un encabezado Cookie. */
export function cookieFrom(res: Response): string {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .filter((c) => !c!.endsWith('='))
    .join('; ');
}

let counter = 0;
export const uniqueEmail = (name = 'persona') => `${name}.${Date.now()}.${++counter}@ejemplo.test`;
export const PASSWORD = 'ContraseñaSegura123';

/** Crea una cuenta, marca el correo como verificado (atajo) e inicia sesión. */
export async function signUpVerified(name = 'Ana', email = uniqueEmail(), locale = 'es') {
  const up = await call('POST', '/api/auth/sign-up/email', {
    body: { name, email, password: PASSWORD, locale },
  });
  if (up.status !== 200) throw new Error(`sign-up ${up.status}: ${JSON.stringify(up.json)}`);
  await db.update(schema.users).set({ emailVerified: true }).where(eq(schema.users.email, email));
  const session = await signIn(email);
  return { email, session, userId: up.json.user.id as string };
}

export async function signIn(email: string, password = PASSWORD): Promise<Session> {
  const r = await call('POST', '/api/auth/sign-in/email', { body: { email, password } });
  if (r.status !== 200) throw new Error(`sign-in ${r.status}: ${JSON.stringify(r.json)}`);
  return { cookie: cookieFrom(r.res) };
}

export async function createBusiness(session: Session, name = 'Tacos Lupita') {
  const r = await call('POST', '/api/businesses', { session, body: { name } });
  if (r.status !== 201) throw new Error(`create business ${r.status}`);
  return (r.json as CreateBusinessResultDto).membership.business.id;
}

/** Último enlace enviado a un correo (del transporte en memoria). */
export function lastLinkTo(email: string, kind?: string): string {
  const mail = [...outbox].reverse().find((m) => m.to === email && (!kind || m.kind === kind));
  if (!mail) throw new Error(`No hay correo para ${email}`);
  const link = mail.text.match(/https?:\/\/\S+/)?.[0];
  if (!link) throw new Error('El correo no trae enlace');
  return link;
}
