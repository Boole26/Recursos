import { useI18n } from '../../core/i18n/i18n';
import { paths } from '../../app/router/routes';
import { Crests } from '../../shared/components/brand/crests';
import { Button } from '../../shared/components/button/button';
import { usePageTitle } from '../../shared/hooks/use-page-title';

export function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t.notFound.title);
  return (
    <div className="auth-form" style={{ textAlign: 'center', justifyItems: 'center' }}>
      <Crests className="not-found__crests" />
      <h1 className="t-h1">{t.notFound.title}</h1>
      <p className="t-muted">{t.notFound.body}</p>
      <Button to={paths.home} variant="accent">
        {t.notFound.cta}
      </Button>
    </div>
  );
}
