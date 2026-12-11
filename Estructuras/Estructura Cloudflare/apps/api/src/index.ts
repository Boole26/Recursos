// Punto de entrada del Worker. Exporta un handler por tipo de evento:
// - fetch: la API (/api/*). Las pantallas las sirve Cloudflare desde apps/web/dist.
// - scheduled: Cron Triggers (jobs/cron).
// En próximas fases se suman `queue` (jobs/queues) y las clases Workflow (jobs/workflows).
import { createApp } from './app';
import type { Bindings } from './config/bindings';
import { runScheduled } from './jobs/cron';

const app = createApp();

export default {
  fetch: app.fetch,
  scheduled: (controller, env, ctx) => {
    ctx.waitUntil(runScheduled(controller, env));
  },
} satisfies ExportedHandler<Bindings>;
