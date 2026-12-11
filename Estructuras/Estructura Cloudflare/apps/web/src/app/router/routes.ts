// Todas las rutas de la app en un solo lugar. Para enlazar usa `paths.x`; nunca una URL a mano.
// Las rutas van en inglés (como el código); los textos visibles cambian con el idioma.
export const paths = {
  home: '/',
  login: '/login',
  signup: '/signup',
  checkEmail: '/check-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  onboarding: '/onboarding',
  invitation: (token = ':token') => `/invite/${token}`,
  settingsBusiness: '/settings/business',
  settingsTeam: '/settings/team',
  settingsProfile: '/settings/profile',
} as const;

/** A dónde volver después de entrar (?next=…). Solo rutas internas. */
export function safeNext(next: string | null | undefined, fallback: string = paths.home) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}
