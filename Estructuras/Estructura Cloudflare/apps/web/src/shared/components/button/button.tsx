import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './button.scss';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  children: ReactNode;
  className?: string;
}

type AsButton = BaseProps &
  ComponentPropsWithoutRef<'button'> & { to?: undefined; loading?: boolean };
type AsLink = BaseProps & { to: string; loading?: undefined };

export type ButtonProps = AsButton | AsLink;

/** Botón del Brandbook. Con `to` es un enlace interno. */
export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', block, className, children } = props;
  const classes = [
    'fn-btn',
    `fn-btn--${variant}`,
    `fn-btn--${size}`,
    block && 'fn-btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    block: _b,
    className: _c,
    children: _ch,
    to: _t,
    loading,
    disabled,
    ...rest
  } = props;
  return (
    <button
      type="button"
      {...rest}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <span className="fn-btn__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
