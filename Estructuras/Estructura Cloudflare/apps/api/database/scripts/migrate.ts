// Aplica las migraciones de database/migrations a la base de DATABASE_URL.
// Lo corre el CI antes de publicar el Worker (staging y producción) y tú en local con `pnpm db:migrate`.
// Drizzle guarda lo aplicado en drizzle.__drizzle_migrations: repetirlo no hace nada.
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const url = process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/app_dev';
const target = new URL(url);
console.info(`Migrando ${target.hostname}${target.pathname} …`);

const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  await migrate(drizzle(pool), {
    migrationsFolder: join(dirname(fileURLToPath(import.meta.url)), '../migrations'),
  });
  const { rows } = await pool.query<{ n: number }>(
    'select count(*)::int as n from drizzle.__drizzle_migrations',
  );
  console.info(`Listo: ${rows[0]?.n ?? 0} migraciones aplicadas en total.`);
} catch (err) {
  console.error('Falló la migración:', (err as Error).message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
