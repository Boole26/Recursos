// Contrato de la API: lo que devuelve cada ruta. La API lo cumple y la web lo consume.
// Fechas en ISO 8601 (texto), ids en UUID.
import type { Country, ErrorCode, InvitationStatus, Lang, Role } from '../constants';

export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    /** Campos con error de validación: { email: ['invalid_format'] } */
    fields?: Record<string, string[]>;
  };
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  locale: Lang;
}

export interface BusinessDto {
  id: string;
  name: string;
  language: Lang;
  /** Para leer teléfonos sin código de país. */
  country: Country;
  timezone: string;
  createdAt: string;
}

/** Un negocio al que pertenece la persona, con su rol en él. */
export interface MembershipDto {
  business: BusinessDto;
  role: Role;
}

export interface MeDto {
  user: UserDto;
  memberships: MembershipDto[];
}

/**
 * Respuesta de crear un negocio: el negocio nuevo y "yo" ya actualizado (con el negocio y,
 * si era el primero, con el idioma de la cuenta). La web no necesita pedir nada más.
 */
export interface CreateBusinessResultDto {
  membership: MembershipDto;
  me: MeDto;
}

export interface MemberDto {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
}

export interface InvitationDto {
  id: string;
  email: string;
  role: Role;
  status: InvitationStatus;
  invitedBy: string;
  expiresAt: string;
  createdAt: string;
}

/** Lo que ve alguien que abre el enlace de una invitación (sin datos privados). */
export interface InvitationPreviewDto {
  businessName: string;
  email: string;
  role: Role;
  status: InvitationStatus;
  invitedByName: string;
  expiresAt: string;
}

export interface PublicConfigDto {
  environment: 'local' | 'staging' | 'production';
  appUrl: string;
  version: string;
}
