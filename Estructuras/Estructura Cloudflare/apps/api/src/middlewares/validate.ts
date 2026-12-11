// validate('json', schema): valida con Zod (los schemas de @app/shared) y responde 422
// con { fields: { campo: ['código'] } } si algo no cuadra.
import { zValidator } from '@hono/zod-validator';
import type { ValidationTargets } from 'hono';
import type { ZodType } from 'zod';
import { AppError } from '../utils/errors';

export const validate = <T extends ZodType, Target extends keyof ValidationTargets>(
  target: Target,
  schema: T,
) =>
  zValidator(target, schema, (result) => {
    if (!result.success) {
      const fields: Record<string, string[]> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        (fields[key] ??= []).push(issue.code);
      }
      throw new AppError('validation_error', 'Datos inválidos', fields);
    }
  });
