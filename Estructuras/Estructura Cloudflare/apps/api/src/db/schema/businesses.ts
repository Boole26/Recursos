// Negocios (los clientes de Mi Producto). Todo lo demás de la app cuelga de business_id.
import { sql } from 'drizzle-orm';
import { check, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps } from './_columns';
import { users } from './users';

export const businesses = pgTable(
  'businesses',
  {
    id: id(),
    name: text('name').notNull(),
    /** Idioma principal del negocio: correos a invitados sin cuenta, contenido por defecto. */
    language: text('language').notNull().default('es'),
    /** País del negocio: con él se leen los teléfonos escritos sin código de país. */
    country: text('country', { enum: ['US', 'MX'] })
      .notNull()
      .default('US'),
    timezone: text('timezone').notNull().default('America/New_York'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    ...timestamps(),
  },
  (t) => [
    check('businesses_language_check', sql`${t.language} in ('es', 'en')`),
    check('businesses_country_check', sql`${t.country} in ('US', 'MX')`),
  ],
);
