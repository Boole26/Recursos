/** Idiomas de la app. Español es el principal. */
export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

/**
 * Roles dentro de un negocio, de mayor a menor.
 * - owner: dueño; todo, incluido cambiar roles y borrar el negocio.
 * - admin: administra el negocio y el equipo, pero no toca a los dueños.
 * - member: usa la app; no administra el equipo.
 */
export const ROLES = ['owner', 'admin', 'member'] as const;
export type Role = (typeof ROLES)[number];

/** Roles que pueden invitar, quitar personas y editar el negocio. */
export const MANAGER_ROLES: readonly Role[] = ['owner', 'admin'];

/** Encabezado con el que la web le dice a la API qué negocio está activo. */
export const BUSINESS_HEADER = 'X-Business-Id';

/** Una invitación vale 7 días. */
export const INVITATION_TTL_DAYS = 7;

export const INVITATION_STATUSES = ['pending', 'accepted', 'revoked', 'expired'] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

/** Países donde opera un negocio. Decide cómo se leen los teléfonos sin código de país. */
export const COUNTRIES = ['US', 'MX'] as const;
export type Country = (typeof COUNTRIES)[number];
export const DEFAULT_COUNTRY: Country = 'US';

/** Zonas horarias que ofrecemos al crear un negocio (EE. UU. y México primero). */
export const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Phoenix',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'America/Puerto_Rico',
  'America/Mexico_City',
  'America/Monterrey',
  'America/Tijuana',
  'America/Cancun',
] as const;
export const DEFAULT_TIMEZONE = 'America/New_York';

/** Reglas de contraseña (las mismas en la web y en Better Auth). */
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** Códigos de error de la API. La web los traduce con i18n. */
export const ERROR_CODES = [
  'bad_request',
  'validation_error',
  'unauthorized',
  'forbidden',
  'not_found',
  'conflict',
  'rate_limited',
  'payload_too_large',
  'business_required',
  'last_owner',
  'already_member',
  'invitation_invalid',
  'invitation_email_mismatch',
  'internal_error',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];
