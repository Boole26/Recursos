// TODO(plantilla): mensaje de marca del panel lateral.
// Pantallas sin sesión (entrar, registro, contraseña, invitación): tarjeta centrada sobre Arena,
// con un panel Verde Mi Producto y el mensaje de la marca en pantallas grandes.
import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { useI18n } from '../../core/i18n/i18n';
import { BrandMark } from '../../shared/components/brand/brand-mark';
import { Crests } from '../../shared/components/brand/crests';
import { LanguageToggle } from '../../shared/components/language-toggle/language-toggle';
import './auth-layout.scss';

export function AuthLayout({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="auth-layout">
      <aside className="auth-layout__brand" data-theme="dark">
        <BrandMark size="lg" byline />
        <p className="auth-layout__tagline">{t.auth.tagline}</p>
        <Crests className="auth-layout__crests" />
      </aside>
      <main className="auth-layout__main">
        <div className="auth-layout__top">
          <span className="auth-layout__mobile-brand">
            <BrandMark size="sm" />
          </span>
          <LanguageToggle />
        </div>
        <div className="auth-layout__card">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
