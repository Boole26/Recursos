// Límites de peticiones: se aplican ANTES de consultar la base con datos que manda quien llama,
// por IP en todo /api y por persona después de autenticar.
// Si falta el binding del límite, la API no queda abierta: responde 500 (configuración incompleta).
import { describe, expect, it } from 'vitest';
import type { Bindings } from '../../src/config/bindings';
import { app, env, fakeRateLimiter } from '../helpers';

const limited = (max: number): Bindings => ({
  ...env,
  AUTH_RATE_LIMITER: fakeRateLimiter(max),
  API_RATE_LIMITER: fakeRateLimiter(max),
});

async function get(bindings: Bindings, path: string, headers: Record<string, string> = {}) {
  const res = await app.request(path, { method: 'GET', headers }, bindings);
  return res.status;
}

describe('límite de peticiones', () => {
  it('invitaciones: adivinar enlaces tiene límite por IP', async () => {
    const bindings = limited(3);
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) {
      statuses.push(
        await get(bindings, `/api/invitations/inventado-${i}-${'y'.repeat(30)}`, {
          'cf-connecting-ip': '203.0.113.8',
        }),
      );
    }
    expect(statuses).toEqual([410, 410, 410, 429, 429]);
  });

  it('sin el binding del límite la API no queda abierta: responde 500', async () => {
    const {
      AUTH_RATE_LIMITER: _a,
      API_RATE_LIMITER: _b,
      ...rest
    } = env as Bindings & {
      AUTH_RATE_LIMITER?: unknown;
      API_RATE_LIMITER?: unknown;
    };
    expect(await get(rest as Bindings, '/api/health')).toBe(500);
  });
});
