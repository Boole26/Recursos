// Guardias de rutas: quién puede ver qué según la sesión.
import type { ReactNode } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useSession } from '../../core/session/session';
import { LoadingScreen } from '../../shared/components/loading/loading-screen';
import { paths, safeNext } from './routes';

/** Pide sesión; si no hay, manda a entrar y regresa aquí después. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'loading') return <LoadingScreen />;
  if (status === 'anonymous') {
    const next = location.pathname + location.search;
    return <Navigate to={`${paths.login}?next=${encodeURIComponent(next)}`} replace />;
  }
  return children;
}

/** Pide al menos un negocio; si no hay, lleva a crear el primero. */
export function RequireBusiness({ children }: { children: ReactNode }) {
  const { me } = useSession();
  if (me && me.memberships.length === 0) return <Navigate to={paths.onboarding} replace />;
  return children;
}

/** Entrar y registro: si ya hay sesión, no tiene caso mostrarlas. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const [params] = useSearchParams();
  if (status === 'loading') return <LoadingScreen />;
  if (status === 'authenticated') return <Navigate to={safeNext(params.get('next'))} replace />;
  return children;
}
