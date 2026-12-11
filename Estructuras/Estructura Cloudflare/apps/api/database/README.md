# database/

PostgreSQL 17 en Neon (staging y producción) y PostgreSQL local para desarrollar. El esquema se escribe en TypeScript (`src/db/schema/`, una tabla por archivo) y las migraciones quedan como SQL numerado aquí.

| Carpeta                | Qué va                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `migrations/`          | `0000_create_auth_and_businesses.sql`, … generadas con `pnpm db:generate --name <qué_hace>` y revisadas a mano. `meta/` es el registro de Drizzle: no se edita. |
| `seeds/`               | `seed-dev.ts`: datos de prueba solo para la base local (`pnpm db:seed`).                                                                                        |
| `scripts/`             | `migrate.ts`: aplica las migraciones (lo usa el CI y `pnpm db:migrate`).                                                                                        |
| `scripts/maintenance/` | Scripts de mantenimiento puntual (correcciones de datos). Vacía en fase 1.                                                                                      |
| `scripts/diagnostics/` | Consultas para revisar problemas en producción, solo lectura.                                                                                                   |
| `scripts/backups/`     | Neon hace los respaldos (restauración a un punto en el tiempo). Ver docs/deployment.md.                                                                         |

## Reglas

1. **Nunca se edita una migración ya aplicada.** Si algo cambió, se crea otra.
2. Cada PR que toca `src/db/schema/` trae su migración **y** el cambio en `docs/data-dictionary.md`.
3. Cada tabla lleva `id` (UUID), `created_at`, `updated_at` y, si es de un cliente, `business_id`.
4. Nombres en inglés y `snake_case`. Valores cerrados (roles, estados, idiomas) con `CHECK`.
5. El CI aplica las migraciones a staging en cada merge a `main` y a producción en el despliegue manual, **antes** de publicar el Worker. Por eso un cambio de esquema debe ser compatible con la versión anterior del código (agregar antes de quitar).
