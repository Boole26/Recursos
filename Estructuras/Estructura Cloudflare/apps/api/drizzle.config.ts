// drizzle-kit generate → crea el SQL numerado en database/migrations (0001_…sql).
// Una persona lo revisa antes de aplicarlo; nunca se edita una migración ya aplicada.
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './database/migrations',
  migrations: { prefix: 'index' },
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/app_dev',
  },
  strict: true,
  verbose: true,
});
