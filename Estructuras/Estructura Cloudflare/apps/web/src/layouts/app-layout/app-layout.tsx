// La app con sesión: barra lateral (en celular, menú desplegable), negocio activo y contenido.
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useI18n } from '../../core/i18n/i18n';
import { useSession } from '../../core/session/session';
import { paths } from '../../app/router/routes';
import { BrandMark } from '../../shared/components/brand/brand-mark';
import { Button } from '../../shared/components/button/button';
import { LanguageToggle } from '../../shared/components/language-toggle/language-toggle';
import './app-layout.scss';

export function AppLayout() {
  const { t, roles } = useI18n();
  const { me, active, selectBusiness, signOut } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!me || !active) return null;

  const links = [
    { to: paths.home, label: t.nav.home, end: true },
    { to: paths.settingsTeam, label: t.nav.team },
    { to: paths.settingsBusiness, label: t.nav.business },
    { to: paths.settingsProfile, label: t.nav.profile },
  ];

  return (
    <div className={`app-layout${open ? ' app-layout--open' : ''}`}>
      <header className="app-layout__topbar">
        <BrandMark size="sm" />
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={open}
          aria-controls="app-sidebar"
          onClick={() => setOpen((o) => !o)}
        >
          {t.nav.menu}
        </Button>
      </header>

      <aside className="app-layout__sidebar" id="app-sidebar">
        <div className="app-layout__brand">
          <BrandMark size="md" byline />
        </div>

        <label className="app-layout__business">
          <span className="t-overline t-muted">{t.nav.switchBusiness}</span>
          <select
            value={active.business.id}
            onChange={(e) => {
              setOpen(false);
              if (e.target.value === '__new') navigate(paths.onboarding);
              else selectBusiness(e.target.value);
            }}
          >
            {me.memberships.map((m) => (
              <option key={m.business.id} value={m.business.id}>
                {m.business.name}
              </option>
            ))}
            <option value="__new">+ {t.nav.newBusiness}</option>
          </select>
          <span className="t-small t-muted">{roles[active.role]}</span>
        </label>

        <nav className="app-layout__nav" aria-label={t.nav.menu}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className="app-layout__link"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-layout__user">
          <div>
            <p className="t-label">{me.user.name}</p>
            <p className="t-small t-muted app-layout__email">{me.user.email}</p>
          </div>
          <div className="app-layout__user-actions">
            <LanguageToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await signOut();
                navigate(paths.login, { replace: true });
              }}
            >
              {t.auth.logout}
            </Button>
          </div>
        </div>
      </aside>

      <main className="app-layout__main" key={active.business.id}>
        <Outlet />
      </main>
    </div>
  );
}
