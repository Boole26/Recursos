// Better Auth: cuentas, contraseñas (scrypt nativo), sesiones en cookie y verificación de correo.
// Es una librería (no un servicio externo): las tablas viven en nuestra base (users, sessions,
// accounts, verifications) y las rutas en /api/auth/*. Se crea una instancia por petición porque
// la conexión a la base (Hyperdrive) es por petición.
import { langSchema, PASSWORD_MAX, PASSWORD_MIN } from '@app/shared';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { AppConfig } from '../../config/env';
import type { Db } from '../../db/client';
import * as schema from '../../db/schema';
import type { Mailer } from '../../integrations/email';
import { sendResetPasswordEmail, sendVerificationEmail } from './auth.service';

/** Better Auth no tipa los campos extra dentro de sus callbacks. */
const localeOf = (user: object) => (user as { locale?: string }).locale;

export interface AuthDeps {
  db: Db;
  config: AppConfig;
  mailer: Mailer;
}

export function createAuth({ db, config, mailer }: AuthDeps) {
  return betterAuth({
    appName: 'Mi Producto',
    baseURL: config.appUrl,
    basePath: '/api/auth',
    secret: config.authSecret,
    trustedOrigins: [config.appUrl],
    telemetry: { enabled: false },

    database: drizzleAdapter(db, {
      provider: 'pg',
      usePlural: true,
      schema: {
        users: schema.users,
        sessions: schema.sessions,
        accounts: schema.accounts,
        verifications: schema.verifications,
      },
    }),

    user: {
      additionalFields: {
        locale: {
          type: 'string',
          required: false,
          defaultValue: 'es',
          input: true,
          validator: { input: langSchema },
        },
      },
    },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) =>
        sendResetPasswordEmail(
          mailer,
          { name: user.name, email: user.email, locale: localeOf(user) },
          url,
        ),
    },

    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 24 * 60 * 60,
      sendVerificationEmail: async ({ user, url }) =>
        sendVerificationEmail(
          mailer,
          { name: user.name, email: user.email, locale: localeOf(user) },
          url,
        ),
    },

    session: {
      expiresIn: 30 * 24 * 60 * 60,
      updateAge: 24 * 60 * 60,
      // Evita una consulta a la base en cada petición; una sesión cerrada tarda ≤5 min en caducar aquí.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },

    // Usamos el limitador de Cloudflare (middlewares/rate-limit.ts): la memoria del Worker no se comparte.
    rateLimit: { enabled: false },

    advanced: {
      cookiePrefix: 'app',
      database: { generateId: 'uuid' },
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSessionData = Auth['$Infer']['Session'];
export type AuthUser = AuthSessionData['user'];
export type AuthSession = AuthSessionData['session'];
