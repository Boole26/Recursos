// Errores con código. Los servicios los lanzan; el middleware de errores los convierte en
// { error: { code, message, fields? } } con el status correcto.
import type { ErrorCode } from '@app/shared';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

const STATUS: Record<ErrorCode, ContentfulStatusCode> = {
  bad_request: 400,
  validation_error: 422,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
  payload_too_large: 413,
  business_required: 400,
  last_owner: 409,
  already_member: 409,
  invitation_invalid: 410,
  invitation_email_mismatch: 403,
  internal_error: 500,
};

export class AppError extends Error {
  readonly status: ContentfulStatusCode;

  constructor(
    readonly code: ErrorCode,
    message?: string,
    readonly fields?: Record<string, string[]>,
  ) {
    super(message ?? code);
    this.name = 'AppError';
    this.status = STATUS[code];
  }
}

export const notFound = (what = 'recurso') => new AppError('not_found', `${what} no encontrado`);
export const forbidden = (why = 'sin permiso') => new AppError('forbidden', why);
