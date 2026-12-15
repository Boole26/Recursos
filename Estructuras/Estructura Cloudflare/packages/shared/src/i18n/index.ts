// Textos que usan la API y la web: correos, roles y errores.
// Español es el original; el inglés se adapta (no se traduce literal). Tuteamos.
import type { Country, ErrorCode, Lang, Role } from '../constants';

export const roleLabels: Record<Lang, Record<Role, string>> = {
  es: { owner: 'Dueño', admin: 'Administrador', member: 'Miembro' },
  en: { owner: 'Owner', admin: 'Admin', member: 'Member' },
};

export const errorMessages: Record<Lang, Record<ErrorCode, string>> = {
  es: {
    bad_request: 'No pudimos entender la petición.',
    validation_error: 'Revisa los campos marcados.',
    unauthorized: 'Tu sesión terminó. Vuelve a entrar.',
    forbidden: 'No tienes permiso para hacer esto.',
    not_found: 'No encontramos lo que buscas.',
    conflict: 'Eso ya existe.',
    rate_limited: 'Demasiados intentos. Espera un minuto y vuelve a probar.',
    payload_too_large: 'Lo que mandaste es demasiado grande.',
    business_required: 'Elige un negocio para continuar.',
    last_owner: 'El negocio necesita al menos un dueño.',
    already_member: 'Esa persona ya es parte del equipo.',
    invitation_invalid: 'Esta invitación ya no es válida.',
    invitation_email_mismatch: 'Esta invitación es para otro correo.',
    internal_error: 'Algo salió mal de nuestro lado. Inténtalo de nuevo.',
  },
  en: {
    bad_request: "We couldn't understand that request.",
    validation_error: 'Check the highlighted fields.',
    unauthorized: 'Your session ended. Please sign in again.',
    forbidden: "You don't have permission to do that.",
    not_found: "We couldn't find that.",
    conflict: 'That already exists.',
    rate_limited: 'Too many tries. Wait a minute and try again.',
    payload_too_large: 'What you sent is too large.',
    business_required: 'Pick a business to continue.',
    last_owner: 'The business needs at least one owner.',
    already_member: 'That person is already on the team.',
    invitation_invalid: 'This invitation is no longer valid.',
    invitation_email_mismatch: 'This invitation is for a different email.',
    internal_error: 'Something went wrong on our side. Please try again.',
  },
};

/** Textos de los correos de la app (plantilla de marca en la API). */
export interface EmailCopy {
  subject: string;
  preheader: string;
  overline: string;
  title: string;
  intro: string;
  button: string;
  note: string;
}

// TODO(plantilla): textos de los correos (asunto, intro, pie) con el nombre del producto.
export const emailCopy = {
  verifyEmail: {
    es: (p: { name: string }): EmailCopy => ({
      subject: 'Confirma tu correo en Mi Producto',
      preheader: 'Un clic y tu cuenta queda lista.',
      overline: 'Tu cuenta',
      title: `¡Hola, ${p.name}!`,
      intro: 'Confirma tu correo para activar tu cuenta de Mi Producto. Es un solo clic.',
      button: 'Confirmar mi correo',
      note: 'El enlace vale 24 horas. Si no creaste una cuenta, ignora este correo.',
    }),
    en: (p: { name: string }): EmailCopy => ({
      subject: 'Confirm your email for Mi Producto',
      preheader: 'One click and your account is ready.',
      overline: 'Your account',
      title: `Hi, ${p.name}!`,
      intro: 'Confirm your email to activate your Mi Producto account. Just one click.',
      button: 'Confirm my email',
      note: "The link works for 24 hours. If you didn't sign up, you can ignore this email.",
    }),
  },
  resetPassword: {
    es: (p: { name: string }): EmailCopy => ({
      subject: 'Cambia tu contraseña de Mi Producto',
      preheader: 'Pediste cambiar tu contraseña.',
      overline: 'Tu cuenta',
      title: `Hola, ${p.name}`,
      intro: 'Recibimos una solicitud para cambiar tu contraseña. Elige una nueva con este botón.',
      button: 'Elegir nueva contraseña',
      note: 'El enlace vale 1 hora. Si no lo pediste tú, ignora este correo: tu contraseña no cambia.',
    }),
    en: (p: { name: string }): EmailCopy => ({
      subject: 'Reset your Mi Producto password',
      preheader: 'You asked to reset your password.',
      overline: 'Your account',
      title: `Hi, ${p.name}`,
      intro: 'We got a request to reset your password. Pick a new one with this button.',
      button: 'Pick a new password',
      note: "The link works for 1 hour. If this wasn't you, ignore this email: your password stays the same.",
    }),
  },
  invitation: {
    es: (p: { inviter: string; business: string; role: string }): EmailCopy => ({
      subject: `${p.inviter} te invitó a ${p.business} en Mi Producto`,
      preheader: `Únete al equipo de ${p.business}.`,
      overline: 'Invitación',
      title: `Te esperan en ${p.business}`,
      intro: `${p.inviter} te invitó a unirte a ${p.business} en Mi Producto como ${p.role.toLowerCase()}.`,
      button: 'Aceptar invitación',
      note: 'La invitación vale 7 días. Si no conoces a quien te invitó, ignora este correo.',
    }),
    en: (p: { inviter: string; business: string; role: string }): EmailCopy => ({
      subject: `${p.inviter} invited you to ${p.business} on Mi Producto`,
      preheader: `Join the ${p.business} team.`,
      overline: 'Invitation',
      title: `${p.business} is waiting for you`,
      intro: `${p.inviter} invited you to join ${p.business} on Mi Producto as ${p.role.toLowerCase()}.`,
      button: 'Accept invitation',
      note: "The invitation works for 7 days. If you don't know who sent it, ignore this email.",
    }),
  },
  footer: {
    es: 'Los likes no son ventas. Los followers no son clientes.',
    en: "Likes aren't sales. Followers aren't customers.",
  },
} as const;

export const countryLabels: Record<Lang, Record<Country, string>> = {
  es: { US: 'Estados Unidos', MX: 'México' },
  en: { US: 'United States', MX: 'Mexico' },
};
