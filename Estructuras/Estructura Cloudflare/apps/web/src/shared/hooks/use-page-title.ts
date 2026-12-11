import { useEffect } from 'react';

/** Título de la pestaña: "Página · Mi Producto". */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Mi Producto` : 'Mi Producto';
  }, [title]);
}
