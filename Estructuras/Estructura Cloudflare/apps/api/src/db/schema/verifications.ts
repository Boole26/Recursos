// Tokens de un solo uso de Better Auth (confirmar correo, cambiar contraseña).
import { index, pgTable, text } from 'drizzle-orm/pg-core';
import { id, timestamps, tstz } from './_columns';

export const verifications = pgTable(
  'verifications',
  {
    id: id(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: tstz('expires_at').notNull(),
    ...timestamps(),
  },
  (t) => [index('verifications_identifier_idx').on(t.identifier)],
);
