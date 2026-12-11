// Convierte cualquier error en { error: { code, message, fields? } }.
// Los errores inesperados se registran con el id de la petición y se responden como 500 genérico.
import type { ApiErrorBody } from '@app/shared';
import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { AppEnv } from '../config/bindings';
import { AppError } from '../utils/errors';
import { log } from '../utils/log';

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  if (err instanceof AppError) {
    const body: ApiErrorBody = {
      error: { code: err.code, message: err.message, ...(err.fields && { fields: err.fields }) },
    };
    return c.json(body, err.status);
  }
  if (err instanceof HTTPException && err.status < 500) {
    const code =
      err.status === 401 ? 'unauthorized' : err.status === 403 ? 'forbidden' : 'bad_request';
    return c.json<ApiErrorBody>({ error: { code, message: err.message } }, err.status);
  }
  log('error', 'unhandled_error', {
    requestId: c.var.requestId,
    path: c.req.path,
    name: err.name,
    message: err.message,
    stack: err.stack?.split('\n').slice(0, 5).join(' | '),
  });
  return c.json<ApiErrorBody>({ error: { code: 'internal_error', message: 'Error interno' } }, 500);
};
