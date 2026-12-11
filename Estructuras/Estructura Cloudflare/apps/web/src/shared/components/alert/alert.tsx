import type { ReactNode } from 'react';
import './alert.scss';

type Tone = 'info' | 'success' | 'warning' | 'danger';

/** Aviso en línea. Los errores se anuncian a lectores de pantalla. */
export function Alert({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div className={`fn-alert fn-alert--${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
