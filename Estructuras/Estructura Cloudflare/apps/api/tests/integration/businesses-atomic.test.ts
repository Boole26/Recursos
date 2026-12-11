// Crear el primer negocio guarda tres cosas (negocio, dueño, idioma de la cuenta) en una
// sola transacción. Aquí se simula que la última falla: no debe quedar nada a medias.
import { eq } from 'drizzle-orm';
import { describe, expect, it, vi } from 'vitest';
import { businesses, users } from '../../src/db/schema';
import { createBusiness } from '../../src/modules/businesses/businesses.service';
import type * as UsersRepository from '../../src/modules/users/users.repository';
import { listMembershipsOfUser } from '../../src/modules/members/members.repository';
import { db, signUpVerified } from '../helpers';

vi.mock('../../src/modules/users/users.repository', async (original) => ({
  ...(await original<typeof UsersRepository>()),
  updateUser: vi.fn(async () => {
    throw new Error('falla simulada al guardar el idioma');
  }),
}));

describe('crear el primer negocio es todo o nada', () => {
  it('si falla guardar el idioma, no se crea el negocio ni la membresía', async () => {
    const ana = await signUpVerified('Ana', undefined, 'en');
    await expect(
      createBusiness(db, ana.userId, { name: 'A medias', language: 'es' }),
    ).rejects.toThrow('falla simulada');
    expect(await listMembershipsOfUser(db, ana.userId)).toHaveLength(0);
    expect(await db.select().from(businesses).where(eq(businesses.name, 'A medias'))).toHaveLength(
      0,
    );
    const [user] = await db.select().from(users).where(eq(users.id, ana.userId));
    expect(user?.locale).toBe('en');
  });
});
