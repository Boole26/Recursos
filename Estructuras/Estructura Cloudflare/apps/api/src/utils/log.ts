// Logs en JSON de una línea: Workers Logs los indexa y se pueden filtrar por campo.
// Regla: nunca datos personales (correos, nombres, tokens). Ids sí.
type Level = 'info' | 'warn' | 'error';

export function log(level: Level, event: string, data: Record<string, unknown> = {}) {
  const line = JSON.stringify({ level, event, ...data });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.info(line);
}
