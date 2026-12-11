// Formularios con los schemas de @app/shared: valida en la web con las mismas reglas que la API
// y muestra los errores (de la web o de la API) traducidos, campo por campo.
import { useState, type FormEvent } from 'react';
import type { ZodType } from 'zod';
import { ApiError } from '../../core/api/client';
import type { Dictionary } from '../../core/i18n/es';
import { useI18n } from '../../core/i18n/i18n';

type Errors = Record<string, string>;

export interface FormHelpers<T> {
  set: <K extends keyof T>(key: K, value: T[K]) => void;
  setFormError: (message: string | null) => void;
}

interface IssueLike {
  code: string;
  path: PropertyKey[];
  minimum?: unknown;
  maximum?: unknown;
  format?: string;
}

export function issueMessage(
  t: Dictionary,
  issue: Pick<IssueLike, 'code' | 'minimum' | 'maximum' | 'format'>,
) {
  switch (issue.code) {
    case 'too_small':
      return Number(issue.minimum) <= 1
        ? t.validation.required
        : t.validation.tooShort(Number(issue.minimum));
    case 'too_big':
      return t.validation.tooLong(Number(issue.maximum));
    case 'invalid_format':
      return issue.format === 'email' ? t.validation.email : t.validation.invalid;
    default:
      return t.validation.invalid;
  }
}

/**
 * T: lo que escribe la persona (valores del formulario).
 * O: lo que sale del schema ya validado (por defecto, lo mismo). Sirve cuando el schema
 *    convierte, por ejemplo, "1,500" en 150000 centavos.
 */
export function useForm<T extends Record<string, unknown>, O = T>(
  schema: ZodType,
  initial: T,
  onValid: (values: O, helpers: FormHelpers<T>) => Promise<void> | void,
) {
  const { t, errors: apiErrors } = useI18n();
  const [values, setValues] = useState<T>(initial);
  const [fieldErrors, setFieldErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setFieldErrors((e) => {
      const { [key as string]: _removed, ...rest } = e;
      return rest;
    });
  };

  const handleError = (err: unknown) => {
    if (err instanceof ApiError) {
      if (err.code === 'network') return setFormError(t.errors.network);
      if (err.fields) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(err.fields).map(([k, codes]) => [
              k,
              issueMessage(t, { code: codes[0] ?? '' }),
            ]),
          ),
        );
      }
      return setFormError(apiErrors[err.code]);
    }
    setFormError(apiErrors.internal_error);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues as unknown as IssueLike[]) {
        const key = String(issue.path[0] ?? '_');
        errs[key] ??= issueMessage(t, issue);
      }
      setFieldErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      await onValid(parsed.data as O, { set, setFormError });
    } catch (err) {
      handleError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return { values, set, fieldErrors, formError, setFormError, submitting, onSubmit, handleError };
}
