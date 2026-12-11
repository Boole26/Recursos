// Lee y valida los bindings y secretos del Worker (no hay process.env en Workers).
// Si falta algo obligatorio, la API responde 500 y lo deja en el log, en vez de fallar a medias.
import { z } from 'zod';
import type { Bindings } from './bindings';

const configSchema = z
  .object({
    ENVIRONMENT: z.enum(['local', 'staging', 'production', 'test']),
    APP_URL: z.url(),
    EMAIL_TRANSPORT: z.enum(['resend', 'log', 'memory']),
    EMAIL_FROM: z.string().min(3),
    EMAIL_REPLY_TO: z.email(),
    BETTER_AUTH_SECRET: z.string().min(32),
    RESEND_API_KEY: z.string().optional(),
  })
  .refine((c) => c.EMAIL_TRANSPORT !== 'resend' || !!c.RESEND_API_KEY, {
    message: 'RESEND_API_KEY es obligatorio cuando EMAIL_TRANSPORT=resend',
    path: ['RESEND_API_KEY'],
  });

export interface AppConfig {
  environment: 'local' | 'staging' | 'production' | 'test';
  appUrl: string;
  authSecret: string;
  email: {
    transport: 'resend' | 'log' | 'memory';
    from: string;
    replyTo: string;
    resendApiKey?: string;
  };
  version: string;
}

/** Versión que muestra /api/config (la pone el despliegue con --var APP_VERSION:…). */
const versionOf = (env: Bindings) =>
  (env as unknown as { APP_VERSION?: string }).APP_VERSION ?? 'dev';

export function readConfig(env: Bindings): AppConfig {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Configuración incompleta del Worker: ${fields}`);
  }
  const c = parsed.data;
  return {
    environment: c.ENVIRONMENT,
    appUrl: c.APP_URL.replace(/\/$/, ''),
    authSecret: c.BETTER_AUTH_SECRET,
    email: {
      transport: c.EMAIL_TRANSPORT,
      from: c.EMAIL_FROM,
      replyTo: c.EMAIL_REPLY_TO,
      resendApiKey: c.RESEND_API_KEY,
    },
    version: versionOf(env),
  };
}
