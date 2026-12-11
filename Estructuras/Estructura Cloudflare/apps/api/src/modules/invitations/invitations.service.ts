// Invitaciones al equipo.
// - Dueños y administradores invitan; solo un dueño puede invitar a otro dueño.
// - El enlace lleva un token aleatorio; en la base solo queda su hash. Vale 7 días.
// - Se acepta con la sesión de la persona invitada: el correo verificado debe coincidir.
import {
  emailCopy,
  INVITATION_TTL_DAYS,
  inviteMemberSchema,
  langSchema,
  roleLabels,
  type InvitationDto,
  type InvitationPreviewDto,
  type InviteMemberInput,
  type MembershipDto,
  type Role,
} from '@app/shared';
import type { AppConfig } from '../../config/env';
import type { Db } from '../../db/client';
import type { Mailer } from '../../integrations/email';
import { renderEmail } from '../../integrations/email/template';
import { AppError, notFound } from '../../utils/errors';
import { randomToken, sha256 } from '../../utils/tokens';
import { toMembershipDto } from '../businesses/businesses.model';
import { findBusiness } from '../businesses/businesses.repository';
import { findMembership, insertMember, isEmailMember } from '../members/members.repository';
import { findUserByEmail } from '../users/users.repository';
import { effectiveStatus, toInvitationDto, toInvitationPreviewDto } from './invitations.model';
import * as repo from './invitations.repository';

interface Deps {
  db: Db;
  mailer: Mailer;
  config: AppConfig;
  now?: () => Date;
}

interface Actor {
  userId: string;
  userName: string;
  businessId: string;
  role: Role;
}

const DAY = 24 * 60 * 60 * 1000;

export async function listInvitations(db: Db, businessId: string): Promise<InvitationDto[]> {
  const now = new Date();
  const rows = await repo.listPending(db, businessId, now);
  return rows.map((r) => toInvitationDto(r.invitation, r.invitedByName, now));
}

export async function createInvitation(
  deps: Deps,
  actor: Actor,
  input: InviteMemberInput,
): Promise<InvitationDto> {
  const { db, mailer, config } = deps;
  const now = deps.now?.() ?? new Date();
  const { email, role } = inviteMemberSchema.parse(input);

  if (role === 'owner' && actor.role !== 'owner') {
    throw new AppError('forbidden', 'Solo un dueño puede invitar a otro dueño');
  }
  if (await isEmailMember(db, actor.businessId, email)) throw new AppError('already_member');

  const business = await findBusiness(db, actor.businessId);
  if (!business) throw notFound('negocio');

  const token = randomToken();
  const invitation = await db.transaction(async (tx) => {
    await repo.revokePendingForEmail(tx, actor.businessId, email);
    return repo.insertInvitation(tx, {
      businessId: actor.businessId,
      email,
      role,
      tokenHash: await sha256(token),
      invitedBy: actor.userId,
      expiresAt: new Date(now.getTime() + INVITATION_TTL_DAYS * DAY),
    });
  });

  // Idioma del correo: el de la persona si ya tiene cuenta; si no, el del negocio.
  const existing = await findUserByEmail(db, email);
  const lang = langSchema.catch('es').parse(existing?.locale ?? business.language);
  const copy = emailCopy.invitation[lang]({
    inviter: actor.userName,
    business: business.name,
    role: roleLabels[lang][role],
  });
  await mailer.send({
    ...renderEmail(lang, copy, `${config.appUrl}/invite/${token}`),
    to: email,
    kind: 'invitation',
  });

  return toInvitationDto(invitation, actor.userName, now);
}

export async function revokeInvitation(db: Db, businessId: string, id: string): Promise<void> {
  if (!(await repo.revokeInvitation(db, businessId, id))) throw notFound('invitación');
}

export async function previewInvitation(db: Db, token: string): Promise<InvitationPreviewDto> {
  const row = await repo.findByTokenHash(db, await sha256(token));
  if (!row) throw new AppError('invitation_invalid');
  return toInvitationPreviewDto(row.invitation, row.businessName, row.invitedByName, new Date());
}

export async function acceptInvitation(
  db: Db,
  user: { id: string; email: string; emailVerified: boolean },
  token: string,
): Promise<MembershipDto> {
  const tokenHash = await sha256(token);
  return db.transaction(async (tx) => {
    const now = new Date();
    const row = await repo.findByTokenHash(tx, tokenHash, true);
    if (!row || effectiveStatus(row.invitation, now) !== 'pending') {
      throw new AppError('invitation_invalid');
    }
    const { invitation } = row;
    if (!user.emailVerified || user.email.toLowerCase() !== invitation.email) {
      throw new AppError('invitation_email_mismatch');
    }

    const existing = await findMembership(tx, invitation.businessId, user.id);
    if (!existing) {
      await insertMember(tx, {
        businessId: invitation.businessId,
        userId: user.id,
        role: invitation.role,
      });
    }
    await repo.markAccepted(tx, invitation.id, user.id, now);

    const business = await findBusiness(tx, invitation.businessId);
    if (!business) throw notFound('negocio');
    return toMembershipDto({ business, role: existing?.role ?? invitation.role });
  });
}
