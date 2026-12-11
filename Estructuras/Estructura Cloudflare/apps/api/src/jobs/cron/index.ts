// Despachador de Cron Triggers: cada expresión de "triggers.crons" en wrangler.jsonc
// se asigna aquí a su tarea.
import type { Bindings } from '../../config/bindings';
import { openDb } from '../../db/client';
import { log } from '../../utils/log';
import { dailyCleanup } from './daily-cleanup';

export const CRONS = {
  /** Todos los días 3:17 a. m. hora del Este (08:17 UTC). */
  dailyCleanup: '17 8 * * *',
} as const;

export async function runScheduled(controller: ScheduledController, env: Bindings) {
  const { db, close } = openDb(env.HYPERDRIVE.connectionString);
  try {
    switch (controller.cron) {
      case CRONS.dailyCleanup:
        await dailyCleanup(db);
        break;
      default:
        log('warn', 'cron.unknown', { cron: controller.cron });
    }
  } finally {
    await close();
  }
}
