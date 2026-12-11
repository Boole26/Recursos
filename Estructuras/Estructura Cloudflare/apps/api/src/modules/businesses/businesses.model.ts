import type { BusinessDto, Country, Lang, MembershipDto, Role } from '@app/shared';
import type { BusinessRow } from './businesses.repository';

export const toBusinessDto = (b: BusinessRow): BusinessDto => ({
  id: b.id,
  name: b.name,
  language: b.language as Lang,
  country: b.country as Country,
  timezone: b.timezone,
  createdAt: b.createdAt.toISOString(),
});

export const toMembershipDto = (m: { business: BusinessRow; role: Role }): MembershipDto => ({
  business: toBusinessDto(m.business),
  role: m.role,
});
