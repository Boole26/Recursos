// Envío de correos de la app. Tres transportes según el entorno (EMAIL_TRANSPORT):
// - resend: staging y producción, desde correo.example.com.
// - log: desarrollo local; el enlace sale en la consola de `pnpm dev`.
// - memory: pruebas; los correos quedan en `outbox` para revisarlos.
import type { AppConfig } from '../../config/env';
import { log } from '../../utils/log';
import type { RenderedEmail } from './template';

export interface OutgoingEmail extends RenderedEmail {
  to: string;
  /** Para el log y las pruebas: 'verify_email' | 'reset_password' | 'invitation'. */
  kind: string;
}

export interface Mailer {
  send: (email: OutgoingEmail) => Promise<void>;
}

/** Correos enviados con el transporte `memory` (solo pruebas). */
export const outbox: OutgoingEmail[] = [];

export function createMailer(config: AppConfig['email']): Mailer {
  switch (config.transport) {
    case 'memory':
      return {
        send: async (email) => {
          outbox.push(email);
        },
      };
    case 'log':
      return {
        send: async (email) => {
          // Solo en local: muestra el enlace para poder probar sin correo real.
          const link = email.text.match(/https?:\/\/\S+/)?.[0];
          console.info(`\n📧 [${email.kind}] para ${email.to}\n   ${email.subject}\n   ${link}\n`);
        },
      };
    case 'resend':
      return {
        send: async (email) => {
          const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${config.resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: config.from,
              to: [email.to],
              reply_to: config.replyTo,
              subject: email.subject,
              html: email.html,
              text: email.text,
              tags: [{ name: 'kind', value: email.kind }],
            }),
          });
          if (!res.ok) {
            log('error', 'email.send_failed', { kind: email.kind, status: res.status });
            throw new Error(`Resend respondió ${res.status}`);
          }
          log('info', 'email.sent', { kind: email.kind });
        },
      };
  }
}
