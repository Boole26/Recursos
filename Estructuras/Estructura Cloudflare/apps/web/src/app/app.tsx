import { I18nProvider } from '../core/i18n/i18n';
import { SessionProvider } from '../core/session/session';
import { AppRouter } from './router/app-router';

export function App() {
  return (
    <I18nProvider>
      <SessionProvider>
        <AppRouter />
      </SessionProvider>
    </I18nProvider>
  );
}
