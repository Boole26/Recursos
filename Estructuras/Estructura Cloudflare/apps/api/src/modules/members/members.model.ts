import type { MemberDto, Role } from '@app/shared';

export interface MemberRow {
  id: string;
  userId: string;
  role: Role;
  joinedAt: Date;
  name: string;
  email: string;
}

export const toMemberDto = (m: MemberRow): MemberDto => ({
  id: m.id,
  userId: m.userId,
  name: m.name,
  email: m.email,
  role: m.role,
  joinedAt: m.joinedAt.toISOString(),
});
