import type { Lang, UserDto } from '@app/shared';
import type { UserRow } from './users.repository';

export const toUserDto = (u: UserRow): UserDto => ({
  id: u.id,
  name: u.name,
  email: u.email,
  emailVerified: u.emailVerified,
  locale: u.locale as Lang,
});
