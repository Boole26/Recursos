import { useI18n } from '../../../core/i18n/i18n';
import { Crests } from '../brand/crests';
import './loading.scss';

export function LoadingScreen() {
  const { t } = useI18n();
  return (
    <div className="fn-loading" role="status">
      <Crests className="fn-loading__crests" />
      <span className="fn-visually-hidden">{t.common.loading}</span>
    </div>
  );
}
