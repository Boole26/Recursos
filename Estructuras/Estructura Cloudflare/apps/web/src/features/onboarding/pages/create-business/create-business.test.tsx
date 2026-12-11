import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../../core/i18n/i18n';
import { SessionProvider } from '../../../../core/session/session';
import { CreateBusinessPage } from './create-business';

const user = { id: 'u1', name: 'Ana', email: 'ana@x.test', emailVerified: true, locale: 'es' };
const business = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Tacos Lupita',
  language: 'es',
  timezone: 'America/New_York',
  createdAt: '2026-12-11T00:00:00Z',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function renderPage() {
  return render(
    <I18nProvider lang="es">
      <SessionProvider>
        <MemoryRouter initialEntries={['/onboarding']}>
          <Routes>
            <Route path="/onboarding" element={<CreateBusinessPage />} />
            <Route path="/" element={<p>Inicio</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </I18nProvider>,
  );
}

describe('CreateBusinessPage', () => {
  it('crea el negocio con una sola llamada y usa el "yo" que devuelve la API', async () => {
    let created = false;
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      if (url === '/api/me' && method === 'GET') return json({ user, memberships: [] });
      if (url === '/api/businesses' && method === 'POST') {
        created = true;
        const me = { user: { ...user, locale: 'en' }, memberships: [{ business, role: 'owner' }] };
        return json({ membership: { business, role: 'owner' }, me }, 201);
      }
      return json({ error: { code: 'not_found', message: '' } }, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    renderPage();
    expect(await screen.findByText(/Es el idioma de tu cuenta/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Nombre del negocio'), 'Tacos Lupita');
    await userEvent.selectOptions(screen.getByLabelText('Idioma del negocio'), 'en');
    await userEvent.click(screen.getByRole('button', { name: 'Crear mi negocio' }));

    expect(await screen.findByText('Inicio')).toBeInTheDocument();
    expect(created).toBe(true);
    const writes = fetchMock.mock.calls.filter(([, i]) => (i?.method ?? 'GET') !== 'GET');
    expect(writes.map(([u, i]) => `${i?.method} ${u}`)).toEqual(['POST /api/businesses']);
    // El idioma de la cuenta que devolvió la API ya se aplicó.
    expect(document.documentElement.lang).toBe('en');
  });

  it('con un segundo negocio no dice que cambia el idioma de la cuenta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json({ user, memberships: [{ business, role: 'owner' }] })),
    );
    renderPage();
    expect(await screen.findByText(/Se usa en los correos a tu equipo/)).toBeInTheDocument();
    expect(screen.queryByText(/Es el idioma de tu cuenta/)).not.toBeInTheDocument();
  });
});
