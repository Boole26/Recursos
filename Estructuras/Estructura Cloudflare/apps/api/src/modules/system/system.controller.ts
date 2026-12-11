import type { PublicConfigDto } from '@app/shared';
import { sql } from 'drizzle-orm';
import type { Context } from 'hono';
import type { AppEnv } from '../../config/bindings';
import { log } from '../../utils/log';

/** Revisa que el Worker responda y que la base conteste. Lo usa el despliegue como prueba final. */
export async function health(c: Context<AppEnv>) {
  const start = Date.now();
  try {
    await c.var.db.execute(sql`select 1`);
    return c.json({ ok: true, db: 'ok', dbMs: Date.now() - start, version: c.var.config.version });
  } catch (err) {
    log('error', 'health.db_failed', { message: (err as Error).message });
    return c.json({ ok: false, db: 'error', version: c.var.config.version }, 503);
  }
}

export function config(c: Context<AppEnv>) {
  const { environment, appUrl, version } = c.var.config;
  const body: PublicConfigDto = {
    environment: environment === 'test' ? 'local' : environment,
    appUrl,
    version,
  };
  return c.json(body);
}
