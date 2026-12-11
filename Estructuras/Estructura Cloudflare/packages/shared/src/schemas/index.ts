// Validaciones compartidas: la web las usa en los formularios y la API en cada petición.
// Los mensajes de error se traducen en la web a partir de `issue.code`/`path`, no de este texto.
import { z } from 'zod';
import { COUNTRIES, LANGS, PASSWORD_MAX, PASSWORD_MIN, ROLES, TIMEZONES } from '../constants';

const trimmed = (min: number, max: number) => z.string().trim().min(min).max(max);

export const langSchema = z.enum(LANGS);
export const roleSchema = z.enum(ROLES);
export const timezoneSchema = z.enum(TIMEZONES);
export const countrySchema = z.enum(COUNTRIES);
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const passwordSchema = z.string().min(PASSWORD_MIN).max(PASSWORD_MAX);
export const personNameSchema = trimmed(1, 80);
export const uuidSchema = z.uuid();

// ── Cuenta ──────────────────────────────────────────────────────────────────
export const signUpSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  password: passwordSchema,
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z.object({ password: passwordSchema });

export const updateProfileSchema = z
  .object({
    name: personNameSchema.optional(),
    locale: langSchema.optional(),
  })
  .refine((v) => v.name !== undefined || v.locale !== undefined, { message: 'empty' });
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ── Negocios ────────────────────────────────────────────────────────────────
export const createBusinessSchema = z.object({
  name: trimmed(2, 80),
  language: langSchema.default('es'),
  country: countrySchema.default('US'),
  timezone: timezoneSchema.default('America/New_York'),
});
export type CreateBusinessInput = z.input<typeof createBusinessSchema>;

export const updateBusinessSchema = z
  .object({
    name: trimmed(2, 80).optional(),
    language: langSchema.optional(),
    country: countrySchema.optional(),
    timezone: timezoneSchema.optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: 'empty' });
export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;

// ── Equipo ──────────────────────────────────────────────────────────────────
export const inviteMemberSchema = z.object({
  email: emailSchema,
  role: roleSchema.default('member'),
});
export type InviteMemberInput = z.input<typeof inviteMemberSchema>;

export const updateMemberRoleSchema = z.object({ role: roleSchema });
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;

export const idParamSchema = z.object({ id: uuidSchema });
export const tokenParamSchema = z.object({ token: z.string().min(20).max(200) });

// ── Campos comunes de formularios ──────────────────────────────────────────
// En los formularios, un campo vacío ('') significa "sin dato" (null).
export const blankToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);
export const optionalText = (max: number) =>
  z.preprocess(blankToNull, z.string().trim().max(max).nullable().optional());
export const optionalEmail = z.preprocess(blankToNull, emailSchema.nullable().optional());
/**
 * Teléfono tal como lo escribe la persona (con espacios, guiones, paréntesis). Aquí solo se
 * revisa que tenga entre 7 y 15 dígitos; la API lo convierte a E.164 con el país del negocio
 * (normalizePhone) y lo rechaza si no es un número posible.
 */
export const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine((v) => /^\+?[\d\s().-]+$/.test(v), { message: 'invalid_format' })
  .refine(
    (v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15;
    },
    { message: 'invalid_format' },
  );
export const optionalPhone = z.preprocess(blankToNull, phoneSchema.nullable().optional());
export const optionalDateTime = z.preprocess(
  blankToNull,
  z.iso.datetime({ offset: true }).nullable().optional(),
);

/** Dinero en centavos enteros (US$ 1,500.00 = 150000). Máximo US$ 10 millones. */
export const moneyCentsSchema = z.number().int().min(0).max(1_000_000_000);
