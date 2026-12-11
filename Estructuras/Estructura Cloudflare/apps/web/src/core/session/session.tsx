// Sesión de la web: quién soy (/api/me), mis negocios y cuál está activo.
// El negocio activo se recuerda en este navegador y viaja a la API en X-Business-Id.
import type { Lang, MeDto, MembershipDto } from '@app/shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authClient } from '../api/auth-client';
import { ApiError, get, patch, setActiveBusinessHeader } from '../api/client';
import { useI18n } from '../i18n/i18n';

const BUSINESS_KEY = 'app.business';

type Status = 'loading' | 'anonymous' | 'authenticated';

interface SessionValue {
  status: Status;
  me: MeDto | null;
  active: MembershipDto | null;
  refresh: () => Promise<MeDto | null>;
  /** Pone "yo" tal como lo devolvió la API (por ejemplo, al crear un negocio). */
  replaceMe: (me: MeDto) => void;
  selectBusiness: (businessId: string) => void;
  changeLanguage: (lang: Lang) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

const readSaved = () => {
  try {
    return localStorage.getItem(BUSINESS_KEY);
  } catch {
    return null;
  }
};

export function SessionProvider({ children }: { children: ReactNode }) {
  const { setLang } = useI18n();
  const [status, setStatus] = useState<Status>('loading');
  const [me, setMe] = useState<MeDto | null>(null);
  const [activeId, setActiveId] = useState<string | null>(readSaved);

  const applyMe = useCallback(
    (data: MeDto | null) => {
      setMe(data);
      setStatus(data ? 'authenticated' : 'anonymous');
      if (data) setLang(data.user.locale);
    },
    [setLang],
  );

  /** Pide /api/me. Sin sesión (401) devuelve null. */
  const fetchMe = useCallback(async (): Promise<MeDto | null> => {
    try {
      return await get<MeDto>('/me');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return null;
      throw err;
    }
  }, []);

  const refresh = useCallback(async () => {
    const data = await fetchMe();
    applyMe(data);
    return data;
  }, [fetchMe, applyMe]);

  // Primera carga: ¿hay sesión? (el estado se actualiza en el callback, no en el cuerpo del efecto)
  useEffect(() => {
    let active = true;
    fetchMe().then(
      (data) => active && applyMe(data),
      () => active && applyMe(null),
    );
    return () => {
      active = false;
    };
  }, [fetchMe, applyMe]);

  // El negocio activo: el guardado si sigo perteneciendo a él; si no, el primero.
  const active = useMemo(() => {
    const list = me?.memberships ?? [];
    return list.find((m) => m.business.id === activeId) ?? list[0] ?? null;
  }, [me, activeId]);

  // Se fija durante el render (no en un efecto) para que las peticiones de los hijos ya lo lleven.
  setActiveBusinessHeader(active?.business.id ?? null);

  const selectBusiness = useCallback((id: string) => {
    setActiveId(id);
    try {
      localStorage.setItem(BUSINESS_KEY, id);
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  const changeLanguage = useCallback(
    async (next: Lang) => {
      setLang(next);
      if (status === 'authenticated') {
        await patch('/me', { locale: next }).catch(() => undefined);
        setMe((m) => (m ? { ...m, user: { ...m.user, locale: next } } : m));
      }
    },
    [setLang, status],
  );

  const signOut = useCallback(async () => {
    await authClient.signOut().catch(() => undefined);
    setMe(null);
    setStatus('anonymous');
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      status,
      me,
      active,
      refresh,
      replaceMe: applyMe,
      selectBusiness,
      changeLanguage,
      signOut,
    }),
    [status, me, active, refresh, applyMe, selectBusiness, changeLanguage, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession fuera de SessionProvider');
  return ctx;
}
