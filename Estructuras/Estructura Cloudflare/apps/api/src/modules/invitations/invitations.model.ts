import type { InvitationDto, InvitationPreviewDto, InvitationStatus } from '@app/shared';
import type { InvitationRow } from './invitations.repository';

/** Una invitación pendiente con fecha vencida se muestra como "expired" aunque el cron no haya pasado. */
export const effectiveStatus = (i: InvitationRow, now: Date): InvitationStatus =>
  i.status === 'pending' && i.expiresAt <= now ? 'expired' : i.status;

export const toInvitationDto = (
  i: InvitationRow,
  invitedByName: string | null,
  now: Date,
): InvitationDto => ({
  id: i.id,
  email: i.email,
  role: i.role,
  status: effectiveStatus(i, now),
  invitedBy: invitedByName ?? '',
  expiresAt: i.expiresAt.toISOString(),
  createdAt: i.createdAt.toISOString(),
});

export const toInvitationPreviewDto = (
  i: InvitationRow,
  businessName: string,
  invitedByName: string | null,
  now: Date,
): InvitationPreviewDto => ({
  businessName,
  email: i.email,
  role: i.role,
  status: effectiveStatus(i, now),
  invitedByName: invitedByName ?? '',
  expiresAt: i.expiresAt.toISOString(),
});
