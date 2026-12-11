# jobs/

Lo que en la Estructura Node era `jobs/` aquí se reparte según cuánto dura y qué tan importante es que no se pierda:

| Carpeta      | Herramienta   | Cuándo                                            | Ejemplo en Finosaurio                              |
| ------------ | ------------- | ------------------------------------------------- | -------------------------------------------------- |
| `cron/`      | Cron Triggers | A una hora fija                                   | `daily-cleanup.ts` (fase 1); KPIs diarios (fase 4) |
| `queues/`    | Queues        | Recibir rápido y procesar después                 | Webhooks de Meta y WhatsApp (fase 2)               |
| `workflows/` | Workflows     | Varios pasos que deben terminar aunque falle algo | Publicar un post programado (fase 3)               |

Reglas:

1. **Todo job se puede repetir sin duplicar efectos** (revisar antes de actuar: "¿ya se publicó?", "¿ya está vencida?").
2. Un job abre su propia conexión a la base (`openDb(env.HYPERDRIVE.connectionString)`) y la cierra al terminar.
3. Para sumar un cron: agrega la expresión en `CRONS` (`cron/index.ts`) **y** en `triggers.crons` de `wrangler.jsonc`.
4. Colas y workflows se agregan cuando un módulo los necesite: binding en `wrangler.jsonc`, handler aquí y export en `src/index.ts` (`queue` o la clase del Workflow).
