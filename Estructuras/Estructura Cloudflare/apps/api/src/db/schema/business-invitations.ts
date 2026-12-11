// Invitaciones al equipo de un negocio. Guardamos solo el hash del token del enlace.
import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps, tstz } from './_columns';
import { businesses } from './businesses';
import { users } from './users';

export const businessInvitations = pgTable(
  'business_invitations',
  {
    id: id(),
    businessId: uuid('business_id')
      .notNull()
      .references(() => businesses.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: text('role', { enum: ['owner', 'admin', 'member'] }).notNull(),
    tokenHash: text('token_hash').notNull(),
    status: text('status', { enum: ['pending', 'accepted', 'revoked', 'expired'] })
      .notNull()
      .default('pending'),
    invitedBy: uuid('invited_by').references(() => users.id, { onDelete: 'set null' }),
    acceptedBy: uuid('accepted_by').references(() => users.id, { onDelete: 'set null' }),
    expiresAt: tstz('expires_at').notNull(),
    acceptedAt: tstz('accepted_at'),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('business_invitations_token_hash_unique').on(t.tokenHash),
    index('business_invitations_business_id_idx').on(t.businessId),
    index('business_invitations_email_idx').on(t.email),
    check('business_invitations_role_check', sql`${t.role} in ('owner', 'admin', 'member')`),
    check(
      'business_invitations_status_check',
      sql`${t.status} in ('pending', 'accepted', 'revoked', 'expired')`,
    ),
  ],
);
