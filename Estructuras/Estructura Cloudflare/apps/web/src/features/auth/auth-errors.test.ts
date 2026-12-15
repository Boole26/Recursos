import { errorMessages } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { es } from '../../core/i18n/es';
import { authErrorMessage } from './auth-errors';

const errors = errorMessages.es;
const msg = (err: Parameters<typeof authErrorMessage>[0]) => authErrorMessage(err, es, errors);

describe('authErrorMessage', () => {
  it('traduce los límites por status', () => {
    expect(msg({ status: 429 })).toBe(errors.rate_limited);
    expect(msg({ status: 413 })).toBe(errors.payload_too_large);
  });

  it('traduce los códigos de Better Auth', () => {
    expect(msg({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' })).toBe(es.auth.login.invalid);
    expect(msg({ status: 403, code: 'EMAIL_NOT_VERIFIED' })).toBe(es.auth.login.unverified);
    expect(msg({ status: 422, code: 'USER_ALREADY_EXISTS' })).toBe(es.auth.signup.exists);
    expect(msg({ status: 422, code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' })).toBe(
      es.auth.signup.exists,
    );
    expect(msg({ status: 400, code: 'INVALID_TOKEN' })).toBe(es.auth.reset.invalid);
  });

  it('sin red dice que no hay conexión; lo demás, error interno', () => {
    expect(msg({ status: 0 })).toBe(es.errors.network);
    expect(msg({ status: 500, code: 'OTRA_COSA' })).toBe(errors.internal_error);
    expect(msg(null)).toBe(errors.internal_error);
  });
});
