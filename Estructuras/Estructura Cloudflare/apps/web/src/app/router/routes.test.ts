import { describe, expect, it } from 'vitest';
import { paths, safeNext } from './routes';

describe('safeNext', () => {
  it('acepta rutas internas', () => {
    expect(safeNext('/invite/abc')).toBe('/invite/abc');
  });

  it('rechaza enlaces a otros sitios', () => {
    expect(safeNext('https://malo.example')).toBe(paths.home);
    expect(safeNext('//malo.example')).toBe(paths.home);
    expect(safeNext(null)).toBe(paths.home);
  });
});
