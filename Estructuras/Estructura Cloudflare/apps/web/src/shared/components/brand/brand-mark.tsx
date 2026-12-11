// TODO(plantilla): logo y nombre del producto.
import { Crests } from './crests';
import './brand.scss';

/** Marca de la app (Brandbook): ícono de las tres crestas + "Mi Producto". */
export function BrandMark({
  size = 'md',
  byline = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  byline?: boolean;
}) {
  return (
    <span className={`fn-brand fn-brand--${size}`}>
      <span className="fn-brand__icon" aria-hidden="true">
        <Crests />
      </span>
      <span className="fn-brand__text">
        <span className="fn-brand__name">Mi Producto</span>
        {byline && <span className="fn-brand__by">by Mi Producto</span>}
      </span>
    </span>
  );
}
