import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../../core/i18n/i18n';
import { SessionProvider } from '../../../../core/session/session';
import { LoginPage } from './login';

function renderLogin(lang?: 'es' | 'en') {
  return render(
    <I18nProvider lang={lang}>
      <SessionProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </SessionProvider>
    </I18nProvider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    // Sin sesión: /api/me responde 401.
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: { code: 'unauthorized', message: '' } }), {
            status: 401,
          }),
      ),
    );
  });

  it('valida con las reglas compartidas antes de llamar a la API', async () => {
    renderLogin();
    await userEvent.type(screen.getByLabelText('Correo'), 'no-es-correo');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText(/Escribe un correo válido/)).toBeInTheDocument();
    expect(screen.getByText('Este campo es obligatorio.')).toBeInTheDocument();
  });

  it('arranca en español aunque el teléfono esté en inglés', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    localStorage.clear();
    renderLogin();
    expect(screen.getByRole('heading', { name: 'Entra a Mi Producto' })).toBeInTheDocument();
  });

  it('se muestra en inglés', () => {
    renderLogin('en');
    expect(screen.getByRole('heading', { name: 'Sign in to Mi Producto' })).toBeInTheDocument();
  });
});
