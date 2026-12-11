# Convenciones de nombres

| Qué                          | Cómo                                                                                    | Ejemplo                                                       |
| ---------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Archivos y carpetas          | kebab-case, en inglés                                                                   | `business-members.ts`, `accept-invitation/`                   |
| Piezas de un módulo          | `<módulo>.<pieza>.ts`                                                                   | `invitations.service.ts`                                      |
| Componentes React            | PascalCase; archivo en kebab-case                                                       | `TeamSettingsPage` en `team-settings.tsx`                     |
| Estilos                      | Un `.scss` junto al componente, BEM                                                     | `.team__row`, `.fn-btn--accent`                               |
| Clases de la librería propia | Prefijo `fn-`                                                                           | `fn-btn`, `fn-field`, `fn-alert`                              |
| Tablas                       | snake_case, plural, inglés                                                              | `business_invitations`                                        |
| Columnas                     | snake_case; FKs `<tabla_singular>_id`                                                   | `business_id`, `invited_by`                                   |
| Índices y restricciones      | `<tabla>_<columnas>_<tipo>`                                                             | `business_members_business_user_unique`, `users_locale_check` |
| Migraciones                  | `NNNN_<qué_hace>.sql`                                                                   | `0001_add_channels.sql`                                       |
| Rutas de la API              | `/api/<recurso en plural>`, kebab-case                                                  | `/api/businesses/current/invitations`                         |
| Rutas de la web              | Inglés, kebab-case                                                                      | `/settings/team`, `/forgot-password`                          |
| Códigos de error             | snake_case                                                                              | `invitation_email_mismatch`                                   |
| Variables de entorno         | MAYÚSCULAS                                                                              | `APP_URL`, `BETTER_AUTH_SECRET`                               |
| Bindings de Cloudflare       | MAYÚSCULAS                                                                              | `HYPERDRIVE`, `AUTH_RATE_LIMITER`                             |
| Workers                      | `<producto>[-<entorno>]`                                                                | `mi-producto`, `mi-producto-staging`                          |
| Dominios                     | `mi.<dominio>` y `mi-staging.<dominio>` (un solo nivel: lo cubre el certificado gratis) | `mi.example.com`                                              |
| Claves de i18n               | camelCase, agrupadas por pantalla                                                       | `t.settings.team.invite.title`                                |
| Paquetes del monorepo        | `@app/<nombre>`                                                                         | `@app/shared`                                                 |

Código, tablas y rutas en **inglés**; comentarios, documentación y textos visibles en **español** (los textos visibles también en inglés vía i18n).
