// Correos de la cuenta: confirmar correo y cambiar contraseña, en el idioma de la persona.
import { emailCopy, langSchema } from '@app/shared';
import type { Mailer } from '../../integrations/email';
import { renderEmail } from '../../integrations/email/template';

interface Recipient {
  name: string;
  email: string;
  locale?: string | null;
}

const langOf = (r: Recipient) => langSchema.catch('es').parse(r.locale);

export async function sendVerificationEmail(mailer: Mailer, to: Recipient, url: string) {
  const lang = langOf(to);
  const email = renderEmail(lang, emailCopy.verifyEmail[lang]({ name: to.name }), url);
  await mailer.send({ ...email, to: to.email, kind: 'verify_email' });
}

export async function sendResetPasswordEmail(mailer: Mailer, to: Recipient, url: string) {
  const lang = langOf(to);
  const email = renderEmail(lang, emailCopy.resetPassword[lang]({ name: to.name }), url);
  await mailer.send({ ...email, to: to.email, kind: 'reset_password' });
}
