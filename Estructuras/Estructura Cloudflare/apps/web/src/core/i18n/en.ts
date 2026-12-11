// English (adapted, not translated word for word). Same keys as es.ts.
import type { Dictionary } from './es';

export const en: Dictionary = {
  // TODO(plantilla): nombre de la app y textos de cada pantalla.
  meta: { appName: 'Mi Producto', byline: 'Mi Producto' },
  common: {
    save: 'Save',
    saving: 'Saving…',
    saved: 'Done, saved.',
    cancel: 'Cancel',
    continue: 'Continue',
    back: 'Back',
    loading: 'Loading…',
    remove: 'Remove',
    language: 'Language',
    languages: { es: 'Español', en: 'English' },
    switchTo: 'Español',
    retry: 'Try again',
    or: 'or',
  },
  fields: {
    name: 'Your name',
    email: 'Email',
    password: 'Password',
    newPassword: 'New password',
    businessName: 'Business name',
    businessLanguage: 'Business language',
    country: 'Country',
    countryHint: 'We use it to read phone numbers written without a country code.',
    timezone: 'Time zone',
    role: 'Role',
    passwordHint: 'At least 10 characters. A short phrase is easy to remember and hard to guess.',
  },
  validation: {
    required: 'This field is required.',
    email: 'Enter a valid email, like ana@yourbusiness.com.',
    tooShort: (min: number) => `Too short: at least ${min} characters.`,
    tooLong: (max: number) => `Too long: ${max} characters max.`,
    invalid: 'Check this one.',
  },
  auth: {
    tagline: "Likes aren't sales. Followers aren't customers.",
    login: {
      title: 'Sign in to Mi Producto',
      subtitle: 'Your marketing, all in one place.',
      submit: 'Sign in',
      forgot: 'Forgot your password?',
      noAccount: "Don't have an account yet?",
      toSignup: 'Create one',
      invalid: "That email and password don't match.",
      unverified: 'Confirm your email first. We just sent you the link again.',
    },
    signup: {
      title: 'Create your account',
      subtitle: "It's free to start. We'll ask you to confirm your email.",
      submit: 'Create account',
      haveAccount: 'Already have an account?',
      toLogin: 'Sign in',
      exists: 'There is already an account with that email. Sign in or reset your password.',
      terms: "By creating an account you agree to Mi Producto's Terms and Privacy Policy.",
    },
    checkEmail: {
      title: 'Check your email',
      body: (email: string) =>
        `We sent a link to ${email}. Open it to activate your account. It may take a couple of minutes; check "Promotions" or "Spam" too.`,
      resend: 'Resend email',
      resent: 'Done, we sent it again.',
    },
    forgot: {
      title: 'Forgot your password?',
      subtitle: "Enter your email and we'll send you a link to pick a new one.",
      submit: 'Send link',
      sent: 'If that email has an account, the link is on its way. It works for 1 hour.',
    },
    reset: {
      title: 'Pick your new password',
      submit: 'Save password',
      done: 'Done. You can sign in with your new password.',
      invalid: 'That link is no longer valid. Ask for a new one.',
    },
    logout: 'Sign out',
  },
  onboarding: {
    title: 'Tell us about your business',
    subtitle: "We'll set up your space with this. You can change it later.",
    submit: 'Create my business',
    languageHint:
      'This is the language for your account and emails to your team. Change it anytime in My profile.',
    businessLanguageHint:
      'Used for emails to your team. Change your account language in My profile.',
  },
  nav: {
    home: 'Home',
    settings: 'Settings',
    business: 'Business',
    team: 'Team',
    profile: 'My profile',
    switchBusiness: 'Switch business',
    newBusiness: 'New business',
    menu: 'Menu',
  },
  home: {
    greeting: (name: string) => `Hi, ${name}!`,
    // TODO(plantilla): the product's welcome message.
    intro: 'Your workspace is ready. Start by inviting your team.',
    nextSteps: 'First steps',
    stepTeam: 'Invite your team',
    stepBusiness: 'Check your business details',
  },
  settings: {
    business: {
      title: 'Your business',
      subtitle: 'Name, language and time zone. The language is used in emails to your team.',
      readOnly: 'Only owners and admins can change these details.',
    },
    team: {
      title: 'Team',
      subtitle: 'Who works with you on Mi Producto and what they can do.',
      you: 'You',
      joined: (date: string) => `Since ${date}`,
      leave: 'Leave this business',
      confirmRemove: (name: string) => `Remove ${name} from the team?`,
      confirmLeave: 'Are you sure you want to leave this business?',
      roleHelp: {
        owner: 'Everything, including changing roles.',
        admin: 'Manages the business and the team.',
        member: 'Uses the app.',
      },
      invite: {
        title: 'Invite someone',
        submit: 'Send invitation',
        sent: (email: string) => `Invitation sent to ${email}.`,
      },
      pending: {
        title: 'Pending invitations',
        empty: 'No pending invitations.',
        expires: (date: string) => `Expires ${date}`,
        revoke: 'Cancel',
        resend: 'Resend',
      },
    },
    profile: {
      title: 'My profile',
      subtitle: 'Your name and the language for the app and your emails.',
      emailNote: 'To change your email, write to info@example.com.',
    },
  },
  invitation: {
    title: (business: string) => `You're invited to ${business}`,
    body: (inviter: string, role: string) => `${inviter} invited you as ${role.toLowerCase()}.`,
    forEmail: (email: string) => `The invitation is for ${email}.`,
    accept: 'Accept invitation',
    loginFirst: 'Sign in or create your account with that email to accept it.',
    wrongAccount: (email: string) =>
      `You're signed in with a different account. Sign out and sign in with ${email} to accept.`,
    invalid: 'This invitation is no longer valid. Ask whoever invited you to send a new one.',
    accepted: 'Welcome to the team!',
  },
  notFound: {
    title: 'Nothing here',
    body: 'Not even with longer arms could we find it. Head back home.',
    cta: 'Go home',
  },
  errors: {
    network: 'No connection. Check your internet and try again.',
  },
};
