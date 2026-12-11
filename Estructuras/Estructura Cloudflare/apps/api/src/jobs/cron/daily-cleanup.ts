// Limpieza diaria (Cron Trigger, ver "triggers" en wrangler.jsonc):
// - invitaciones pendientes vencidas → "expired"
// - sesiones y tokens de verificación vencidos → se borran
// Se puede repetir sin efectos dobles (regla de todos los jobs).
import { lt } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { sessions, verifications } from '../../db/schema';
import { expireOld } from '../../modules/invitations/invitations.repository';
import { log } from '../../utils/log';

export async function dailyCleanup(db: Db, now = new Date()) {
  const invitations = await expireOld(db, now);
  const deletedSessions = await db
    .delete(sessions)
    .where(lt(sessions.expiresAt, now))
    .returning({ id: sessions.id });
  const deletedVerifications = await db
    .delete(verifications)
    .where(lt(verifications.expiresAt, now))
    .returning({ id: verifications.id });
  const result = {
    expiredInvitations: invitations,
    deletedSessions: deletedSessions.length,
    deletedVerifications: deletedVerifications.length,
  };
  log('info', 'cron.daily_cleanup', result);
  return result;
}
