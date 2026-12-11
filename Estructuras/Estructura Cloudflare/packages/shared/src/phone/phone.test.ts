import { describe, expect, it } from 'vitest';
import { formatPhone, normalizePhone } from '.';

describe('teléfonos', () => {
  it('lleva cualquier forma de escribir el mismo número a E.164', () => {
    for (const raw of [
      '4045550199',
      '(404) 555-0199',
      '404.555.0199',
      '+1 404 555 0199',
      '1-404-555-0199',
    ]) {
      expect(normalizePhone(raw, 'US')).toBe('+14045550199');
    }
  });

  it('usa el país del negocio para números sin código de país', () => {
    expect(normalizePhone('55 1234 5678', 'MX')).toBe('+525512345678');
    expect(normalizePhone('55 1234 5678', 'US')).not.toBe('+525512345678');
    // Con código de país, el país del negocio no importa.
    expect(normalizePhone('+52 55 1234 5678', 'US')).toBe('+525512345678');
  });

  it('rechaza lo que no puede ser un teléfono', () => {
    expect(normalizePhone('12', 'US')).toBeNull();
    expect(normalizePhone('hola', 'US')).toBeNull();
  });

  it('muestra el número en formato nacional o internacional según el país del negocio', () => {
    expect(formatPhone('+14045550199', 'US')).toBe('(404) 555-0199');
    expect(formatPhone('+525512345678', 'US')).toBe('+52 55 1234 5678');
  });
});
