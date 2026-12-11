import { useCallback, useEffect, useState } from 'react';
import { get } from '../../core/api/client';

interface State<T> {
  data: T | null;
  error: unknown;
  loading: boolean;
}

/** Carga GET /api{path} al montar (y si cambia la ruta) y permite recargar. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: true });

  const load = useCallback(
    () =>
      get<T>(path).then(
        (data) => ({ data, error: null, loading: false }),
        (error: unknown) => ({ data: null, error, loading: false }),
      ),
    [path],
  );

  useEffect(() => {
    let active = true;
    load().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, [load]);

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    setState(await load());
  }, [load]);

  return { ...state, reload };
}
