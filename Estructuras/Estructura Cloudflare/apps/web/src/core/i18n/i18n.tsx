// Idioma de la app. Orden: elección guardada en este navegador → español (idioma principal de la marca).
// No se usa el idioma del teléfono: muchos clientes de Mi Producto tienen el teléfono en inglés y prefieren español.
// Con sesión, la web lo sincroniza con el `locale` de la persona (ver SessionProvider).
import {
  countryLabels,
  DEFAULT_LANG,
  errorMessages,
  LANGS,
  roleLabels,
  type Lang,
} from '@app/shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { en } from './en';
import { es, type Dictionary } from './es';

const DICTIONARIES: Record<Lang, Dictionary> = { es, en };
const STORAGE_KEY = 'app.lang';

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && (LANGS as readonly string[]).includes(saved)) return saved as Lang;
  } catch {
    /* almacenamiento bloqueado */
  }
  return DEFAULT_LANG;
}

interface I18nValue {
  lang: Lang;
  t: Dictionary;
  roles: (typeof roleLabels)[Lang];
  countries: (typeof countryLabels)[Lang];
  errors: (typeof errorMessages)[Lang];
  setLang: (lang: Lang) => void;
  formatDate: (iso: string) => string;
  /** Con `timeZone`, la hora se muestra en esa zona (y su abreviatura si no es la del teléfono). */
  formatDateTime: (iso: string, timeZone?: string) => string;
  formatMoney: (cents: number) => string;
  formatPercent: (ratio: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children, lang: forced }: { children: ReactNode; lang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => forced ?? initialLang());

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  const value = useMemo<I18nValue>(() => {
    const locale = lang === 'es' ? 'es-MX' : 'en-US';
    const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
    const dateTime = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
    const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zoned = new Map<string, Intl.DateTimeFormat>();
    const dateTimeIn = (timeZone: string) => {
      if (!zoned.has(timeZone)) {
        zoned.set(
          timeZone,
          new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZone,
            ...(timeZone !== deviceZone ? { timeZoneName: 'short' as const } : {}),
          }),
        );
      }
      return zoned.get(timeZone)!;
    };
    const money = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    });
    const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
    return {
      lang,
      t: DICTIONARIES[lang],
      roles: roleLabels[lang],
      countries: countryLabels[lang],
      errors: errorMessages[lang],
      setLang,
      formatDate: (iso) => date.format(new Date(iso)),
      formatDateTime: (iso, timeZone) =>
        (timeZone ? dateTimeIn(timeZone) : dateTime).format(new Date(iso)),
      formatMoney: (cents) => money.format(cents / 100),
      formatPercent: (ratio) => percent.format(ratio),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n fuera de I18nProvider');
  return ctx;
}
