// Quién pertenece a qué negocio y con qué rol (owner | admin | member).
import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps } from './_columns';
import { businesses } from './businesses';
import { users } from './users';

export const businessMembers = pgTable(
  'business_members',
  {
    id: id(),
    businessId: uuid('business_id')
      .notNull()
      .references(() => businesses.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role', { enum: ['owner', 'admin', 'member'] }).notNull(),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('business_members_business_user_unique').on(t.businessId, t.userId),
    index('business_members_user_id_idx').on(t.userId),
    check('business_members_role_check', sql`${t.role} in ('owner', 'admin', 'member')`),
  ],
);
