import { describe, expect, it } from 'vitest';
import { createBusinessSchema, inviteMemberSchema, signUpSchema, updateBusinessSchema } from '.';

describe('schemas compartidos', () => {
  it('normaliza el correo y aplica el rol por defecto al invitar', () => {
    const r = inviteMemberSchema.parse({ email: '  Ana@Ejemplo.COM ' });
    expect(r).toEqual({ email: 'ana@ejemplo.com', role: 'member' });
  });

  it('rechaza contraseñas cortas', () => {
    expect(
      signUpSchema.safeParse({ name: 'Ana', email: 'a@b.co', password: 'corta' }).success,
    ).toBe(false);
  });

  it('pone idioma, país y zona horaria por defecto al crear un negocio', () => {
    expect(createBusinessSchema.parse({ name: 'Tacos Lupita' })).toEqual({
      name: 'Tacos Lupita',
      language: 'es',
      country: 'US',
      timezone: 'America/New_York',
    });
  });

  it('no acepta una edición vacía del negocio', () => {
    expect(updateBusinessSchema.safeParse({}).success).toBe(false);
  });
});
