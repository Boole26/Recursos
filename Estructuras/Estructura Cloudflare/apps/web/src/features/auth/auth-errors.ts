// Traduce los errores de Better Auth a nuestros textos.
import type { Dictionary } from '../../core/i18n/es';
import type { errorMessages } from '@app/shared';

export interface AuthClientError {
  status?: number;
  code?: string;
  message?: string;
}

export function authErrorMessage(
  err: AuthClientError | null | undefined,
  t: Dictionary,
  errors: (typeof errorMessages)['es'],
): string {
  if (!err) return errors.internal_error;
  if (err.status === 429) return errors.rate_limited;
  if (err.status === 413) return errors.payload_too_large;
  switch (err.code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
      return t.auth.login.invalid;
    case 'EMAIL_NOT_VERIFIED':
      return t.auth.login.unverified;
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return t.auth.signup.exists;
    case 'INVALID_TOKEN':
      return t.auth.reset.invalid;
    default:
      return err.status === 0 ? t.errors.network : errors.internal_error;
  }
}
