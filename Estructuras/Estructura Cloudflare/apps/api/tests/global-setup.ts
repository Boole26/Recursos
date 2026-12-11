// Deja la base de pruebas vacía y con todas las migraciones aplicadas, una vez por corrida.
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://app:app@localhost:5432/app_test';

export default async function setup() {
  const host = new URL(TEST_DATABASE_URL).hostname;
  if (!['localhost', '127.0.0.1', 'postgres'].includes(host)) {
    throw new Error(`Las pruebas borran la base: solo se permiten bases locales (recibí ${host}).`);
  }
  const pool = new pg.Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
  try {
    await pool.query(
      'drop schema if exists public cascade; drop schema if exists drizzle cascade;',
    );
    await pool.query('create schema public;');
    await migrate(drizzle(pool), {
      migrationsFolder: join(dirname(fileURLToPath(import.meta.url)), '../database/migrations'),
    });
  } finally {
    await pool.end();
  }
}
