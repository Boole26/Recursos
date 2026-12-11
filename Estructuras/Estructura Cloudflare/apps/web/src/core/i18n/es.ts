// Textos de la app en español (el original). en.ts debe tener las mismas claves:
// TypeScript avisa si falta una. Tuteamos. Los errores y roles vienen de @app/shared.
export const es = {
  // TODO(plantilla): nombre de la app y textos de cada pantalla.
  meta: { appName: 'Mi Producto', byline: 'Mi Producto' },
  common: {
    save: 'Guardar',
    saving: 'Guardando…',
    saved: 'Listo, guardado.',
    cancel: 'Cancelar',
    continue: 'Continuar',
    back: 'Volver',
    loading: 'Cargando…',
    remove: 'Quitar',
    language: 'Idioma',
    languages: { es: 'Español', en: 'English' },
    switchTo: 'English',
    retry: 'Reintentar',
    or: 'o',
  },
  fields: {
    name: 'Tu nombre',
    email: 'Correo',
    password: 'Contraseña',
    newPassword: 'Nueva contraseña',
    businessName: 'Nombre del negocio',
    businessLanguage: 'Idioma del negocio',
    country: 'País',
    countryHint: 'Con esto leemos los teléfonos que se escriben sin código de país.',
    timezone: 'Zona horaria',
    role: 'Rol',
    passwordHint:
      'Mínimo 10 caracteres. Una frase corta es fácil de recordar y difícil de adivinar.',
  },
  validation: {
    required: 'Este campo es obligatorio.',
    email: 'Escribe un correo válido, como ana@tunegocio.com.',
    tooShort: (min: number) => `Muy corto: mínimo ${min} caracteres.`,
    tooLong: (max: number) => `Muy largo: máximo ${max} caracteres.`,
    invalid: 'Revisa este dato.',
  },
  auth: {
    tagline: 'Los likes no son ventas. Los followers no son clientes.',
    login: {
      title: 'Entra a Mi Producto',
      subtitle: 'Tu marketing, en un solo lugar.',
      submit: 'Entrar',
      forgot: '¿Olvidaste tu contraseña?',
      noAccount: '¿Todavía no tienes cuenta?',
      toSignup: 'Crea tu cuenta',
      invalid: 'El correo o la contraseña no coinciden.',
      unverified: 'Primero confirma tu correo. Te acabamos de reenviar el enlace.',
    },
    signup: {
      title: 'Crea tu cuenta',
      subtitle: 'Es gratis empezar. Te pedimos confirmar tu correo.',
      submit: 'Crear cuenta',
      haveAccount: '¿Ya tienes cuenta?',
      toLogin: 'Entra aquí',
      exists: 'Ya hay una cuenta con ese correo. Entra o cambia tu contraseña.',
      terms: 'Al crear tu cuenta aceptas los Términos y la Política de privacidad de Mi Producto.',
    },
    checkEmail: {
      title: 'Revisa tu correo',
      body: (email: string) =>
        `Te mandamos un enlace a ${email}. Ábrelo para activar tu cuenta. Puede tardar un par de minutos; revisa también "Promociones" o "Spam".`,
      resend: 'Reenviar el correo',
      resent: 'Listo, te lo reenviamos.',
    },
    forgot: {
      title: '¿Olvidaste tu contraseña?',
      subtitle: 'Escribe tu correo y te mandamos un enlace para elegir una nueva.',
      submit: 'Mandar enlace',
      sent: 'Si ese correo tiene cuenta, ya te llegó el enlace. Vale 1 hora.',
    },
    reset: {
      title: 'Elige tu nueva contraseña',
      submit: 'Guardar contraseña',
      done: 'Listo. Ya puedes entrar con tu nueva contraseña.',
      invalid: 'El enlace ya no es válido. Pide uno nuevo.',
    },
    logout: 'Salir',
  },
  onboarding: {
    title: 'Cuéntanos de tu negocio',
    subtitle: 'Con esto armamos tu espacio. Lo puedes cambiar después.',
    submit: 'Crear mi negocio',
    languageHint:
      'Es el idioma de tu cuenta y de los correos a tu equipo. Lo cambias cuando quieras en Mi perfil.',
    businessLanguageHint:
      'Se usa en los correos a tu equipo. El idioma de tu cuenta lo cambias en Mi perfil.',
  },
  nav: {
    home: 'Inicio',
    settings: 'Ajustes',
    business: 'Negocio',
    team: 'Equipo',
    profile: 'Mi perfil',
    switchBusiness: 'Cambiar de negocio',
    newBusiness: 'Nuevo negocio',
    menu: 'Menú',
  },
  home: {
    greeting: (name: string) => `¡Hola, ${name}!`,
    // TODO(plantilla): la bienvenida del producto.
    intro: 'Tu espacio está listo. Empieza por invitar a tu equipo.',
    nextSteps: 'Primeros pasos',
    stepTeam: 'Invita a tu equipo',
    stepBusiness: 'Revisa los datos de tu negocio',
  },
  settings: {
    business: {
      title: 'Tu negocio',
      subtitle: 'Nombre, idioma y zona horaria. El idioma se usa en los correos a tu equipo.',
      readOnly: 'Solo dueños y administradores pueden cambiar estos datos.',
    },
    team: {
      title: 'Equipo',
      subtitle: 'Quién trabaja contigo en Mi Producto y qué puede hacer.',
      you: 'Tú',
      joined: (date: string) => `Desde ${date}`,
      leave: 'Salir del negocio',
      confirmRemove: (name: string) => `¿Quitar a ${name} del equipo?`,
      confirmLeave: '¿Seguro que quieres salir de este negocio?',
      roleHelp: {
        owner: 'Todo, incluido cambiar roles.',
        admin: 'Administra el negocio y el equipo.',
        member: 'Usa la app.',
      },
      invite: {
        title: 'Invitar a alguien',
        submit: 'Mandar invitación',
        sent: (email: string) => `Invitación enviada a ${email}.`,
      },
      pending: {
        title: 'Invitaciones pendientes',
        empty: 'No hay invitaciones pendientes.',
        expires: (date: string) => `Vence el ${date}`,
        revoke: 'Anular',
        resend: 'Reenviar',
      },
    },
    profile: {
      title: 'Mi perfil',
      subtitle: 'Tu nombre y el idioma de la app y de tus correos.',
      emailNote: 'Para cambiar tu correo, escríbenos a info@example.com.',
    },
  },
  invitation: {
    title: (business: string) => `Te invitaron a ${business}`,
    body: (inviter: string, role: string) => `${inviter} te invitó como ${role.toLowerCase()}.`,
    forEmail: (email: string) => `La invitación es para ${email}.`,
    accept: 'Aceptar invitación',
    loginFirst: 'Entra o crea tu cuenta con ese correo para aceptarla.',
    wrongAccount: (email: string) =>
      `Entraste con otra cuenta. Sal y entra con ${email} para aceptarla.`,
    invalid: 'Esta invitación ya no es válida. Pide a quien te invitó que te mande otra.',
    accepted: '¡Bienvenido al equipo!',
  },
  notFound: {
    title: 'Aquí no hay nada',
    body: 'Ni con los bracitos más largos lo encontramos. Vuelve al inicio.',
    cta: 'Ir al inicio',
  },
  errors: {
    network: 'No hay conexión. Revisa tu internet e inténtalo de nuevo.',
  },
};

export type Dictionary = typeof es;
