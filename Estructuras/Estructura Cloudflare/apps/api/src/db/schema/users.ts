// Personas con cuenta. La maneja Better Auth (módulo auth); `locale` es nuestro.
import { sql } from 'drizzle-orm';
import { boolean, check, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { id, timestamps } from './_columns';

export const users = pgTable(
  'users',
  {
    id: id(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    /** Idioma de la persona: textos de la app y de sus correos ('es' | 'en'). */
    locale: text('locale').notNull().default('es'),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('users_email_unique').on(t.email),
    check('users_locale_check', sql`${t.locale} in ('es', 'en')`),
  ],
);
