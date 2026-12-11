import type { ApiErrorBody } from '@app/shared';
import type { NotFoundHandler } from 'hono';
import type { AppEnv } from '../config/bindings';

export const notFoundHandler: NotFoundHandler<AppEnv> = (c) =>
  c.json<ApiErrorBody>({ error: { code: 'not_found', message: 'Ruta no encontrada' } }, 404);
