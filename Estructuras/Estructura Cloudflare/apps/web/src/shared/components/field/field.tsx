import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import './field.scss';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: ReactNode;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
}

function FieldShell({ label, error, hint, children }: FieldShellProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`fn-field${error ? ' fn-field--error' : ''}`}>
      <label className="fn-field__label" htmlFor={id}>
        {label}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {hint && !error && (
        <p className="fn-field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="fn-field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

type InputProps = ComponentPropsWithoutRef<'input'> & {
  label: string;
  error?: string;
  hint?: ReactNode;
};

/** Campo de texto con etiqueta, ayuda y error accesibles. */
export function TextField({ label, error, hint, ...input }: InputProps) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      {({ id, describedBy, invalid }) => (
        <input
          {...input}
          id={id}
          className="fn-field__control"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
      )}
    </FieldShell>
  );
}

type SelectProps = ComponentPropsWithoutRef<'select'> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  options: { value: string; label: string }[];
};

export function SelectField({ label, error, hint, options, ...select }: SelectProps) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      {({ id, describedBy, invalid }) => (
        <select
          {...select}
          id={id}
          className="fn-field__control fn-field__control--select"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}
