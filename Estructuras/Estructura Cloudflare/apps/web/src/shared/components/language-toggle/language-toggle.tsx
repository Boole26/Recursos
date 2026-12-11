import { useI18n } from '../../../core/i18n/i18n';
import { useSession } from '../../../core/session/session';
import { Button } from '../button/button';

/** Cambia entre español e inglés. Con sesión, también lo guarda en el perfil. */
export function LanguageToggle() {
  const { lang, t } = useI18n();
  const { changeLanguage } = useSession();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => changeLanguage(lang === 'es' ? 'en' : 'es')}
      lang={lang === 'es' ? 'en' : 'es'}
    >
      {t.common.switchTo}
    </Button>
  );
}
