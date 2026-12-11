// Prepara cada petición: id, configuración, base de datos, correo y Better Auth.
// La conexión a la base se abre aquí y se cierra al terminar (sin bloquear la respuesta).
import { createMiddleware } from 'hono/factory';
import type { AppEnv, Bindings } from '../config/bindings';
import { readConfig } from '../config/env';
import { openDb, type DbHandle } from '../db/client';
import { createMailer } from '../integrations/email';
import { createAuth } from '../modules/auth/auth.config';

export type DbOpener = (env: Bindings) => DbHandle;

export const hyperdriveDb: DbOpener = (env) => openDb(env.HYPERDRIVE.connectionString);

export const context = (open: DbOpener = hyperdriveDb) =>
  createMiddleware<AppEnv>(async (c, next) => {
    c.set('requestId', c.req.header('cf-ray') ?? crypto.randomUUID());
    const config = readConfig(c.env);
    const handle = open(c.env);
    const mailer = createMailer(config.email);
    c.set('config', config);
    c.set('db', handle.db);
    c.set('mailer', mailer);
    c.set('auth', createAuth({ db: handle.db, config, mailer }));
    try {
      await next();
    } finally {
      const closing = handle.close();
      try {
        c.executionCtx.waitUntil(closing);
      } catch {
        await closing; // fuera de Workers (pruebas, scripts)
      }
    }
  });
