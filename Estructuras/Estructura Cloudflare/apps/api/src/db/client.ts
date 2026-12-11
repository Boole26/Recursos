// Conexión a PostgreSQL con Drizzle. En Cloudflare la cadena viene de Hyperdrive
// (pool global de conexiones); en pruebas y scripts, de DATABASE_URL.
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema';

export type Db = NodePgDatabase<typeof schema>;
/** Lo que reciben los repositorios: la base o una transacción en curso. */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type Executor = Db | Tx;

export interface DbHandle {
  db: Db;
  /** Cierra las conexiones. En el Worker se llama al terminar cada petición. */
  close: () => Promise<void>;
}

/** Abre un pool pequeño por petición, como recomienda Cloudflare para Hyperdrive. */
export function openDb(connectionString: string): DbHandle {
  const pool = new pg.Pool({ connectionString, max: 5 });
  return { db: drizzle(pool, { schema, casing: 'snake_case' }), close: () => pool.end() };
}

export { schema };
