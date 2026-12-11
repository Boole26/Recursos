// Tipos del Worker. `Env` lo genera `pnpm types` (wrangler types) desde wrangler.jsonc;
// los secretos no están en ese archivo, así que se declaran aquí.
import type { Role } from '@app/shared';
import type { Db } from '../db/client';
import type { Auth, AuthSession, AuthUser } from '../modules/auth/auth.config';
import type { Mailer } from '../integrations/email';
import type { AppConfig } from './env';

export interface Secrets {
  /** Clave de Better Auth para firmar cookies y tokens. La genera el despliegue. */
  BETTER_AUTH_SECRET: string;
  /** Clave de Resend (solo staging y producción). */
  RESEND_API_KEY?: string;
}

export type Bindings = Env & Secrets;

export interface Variables {
  requestId: string;
  config: AppConfig;
  db: Db;
  auth: Auth;
  mailer: Mailer;
  /** Solo después de requireUser. */
  user: AuthUser;
  session: AuthSession;
  /** Solo después de requireBusiness: el negocio activo y el rol de la persona en él. */
  businessId: string;
  role: Role;
}

export interface AppEnv {
  Bindings: Bindings;
  Variables: Variables;
}
