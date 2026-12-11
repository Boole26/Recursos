import { MANAGER_ROLES } from '@app/shared';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { paths } from '../../../../app/router/routes';
import { Button } from '../../../../shared/components/button/button';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import './home.scss';

export function HomePage() {
  const { t } = useI18n();
  const { me, active } = useSession();
  usePageTitle(t.nav.home);
  if (!me || !active) return null;
  const canManage = MANAGER_ROLES.includes(active.role);

  return (
    <div className="page home">
      <div className="page__head">
        <p className="t-overline home__business">{active.business.name}</p>
        <h1 className="t-display">{t.home.greeting(me.user.name.split(' ')[0] ?? me.user.name)}</h1>
        <p className="t-body-lg t-muted">{t.home.intro}</p>
      </div>

      {/* TODO(plantilla): el inicio del producto (resumen, accesos a sus módulos). */}

      {canManage && (
        <section className="card">
          <h2 className="t-h2">{t.home.nextSteps}</h2>
          <div className="card__actions">
            <Button to={paths.settingsTeam} variant="accent">
              {t.home.stepTeam}
            </Button>
            <Button to={paths.settingsBusiness} variant="secondary">
              {t.home.stepBusiness}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
