# Diccionario de datos

PostgreSQL 17. Todas las tablas tienen `id uuid` (PK, `gen_random_uuid()`), `created_at` y `updated_at` (`timestamptz`, se actualiza en cada cambio desde Drizzle). Se actualiza en el mismo PR que la migración.

Migraciones: cada producto genera la suya desde el esquema (`pnpm db:generate --name create_auth_and_businesses`) y la anota aquí.

## Cuenta (módulo auth, Better Auth)

### users

Personas con cuenta.

| Columna          | Tipo    | Notas                                                                       |
| ---------------- | ------- | --------------------------------------------------------------------------- |
| `name`           | text    | Nombre visible.                                                             |
| `email`          | text    | Único (`users_email_unique`). Better Auth lo guarda en minúsculas.          |
| `email_verified` | boolean | `false` hasta abrir el enlace del correo. Sin verificar no se puede entrar. |
| `image`          | text?   | Para "Entrar con Google" (futuro).                                          |
| `locale`         | text    | `es` \| `en` (CHECK). Idioma de la app y de sus correos.                    |

### sessions

| Columna      | Tipo         | Notas                                                                  |
| ------------ | ------------ | ---------------------------------------------------------------------- |
| `user_id`    | uuid → users | Borrado en cascada.                                                    |
| `token`      | text         | Único. Va en la cookie `app.session_token` (firmada).                  |
| `expires_at` | timestamptz  | 30 días; se renueva una vez al día de uso. El cron borra las vencidas. |
| `ip_address` | text?        | De `cf-connecting-ip`.                                                 |
| `user_agent` | text?        |                                                                        |

### accounts

Formas de entrar de cada persona. `provider_id = 'credential'` es correo y contraseña.

| Columna                                                                                                     | Tipo         | Notas                                                      |
| ----------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------- |
| `user_id`                                                                                                   | uuid → users | Borrado en cascada.                                        |
| `account_id`                                                                                                | text         | Id en el proveedor (para credential, el id de la persona). |
| `provider_id`                                                                                               | text         | `credential`, luego `google`.                              |
| `password`                                                                                                  | text?        | **Hash scrypt** (`sal:clave`). Nunca la contraseña.        |
| `access_token`, `refresh_token`, `id_token`, `access_token_expires_at`, `refresh_token_expires_at`, `scope` |              | Solo proveedores OAuth.                                    |

### verifications

Tokens de un solo uso (confirmar correo: 24 h; cambiar contraseña: 1 h). El cron borra los vencidos.

| Columna      | Tipo          |
| ------------ | ------------- |
| `identifier` | text (índice) |
| `value`      | text          |
| `expires_at` | timestamptz   |

## Negocios y equipo

### businesses

Los clientes del producto. Todo lo de la app cuelga de `business_id`.

| Columna      | Tipo          | Notas                                                                                                                                                                                                |
| ------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`       | text          | 2 a 80 caracteres (validado en la API).                                                                                                                                                              |
| `language`   | text          | `es` \| `en` (CHECK). Idioma de correos a invitados sin cuenta y del contenido por defecto. Al crear el **primer** negocio de una persona, también queda como su `users.locale` (misma transacción). |
| `country`    | text          | `US` \| `MX` (CHECK), por defecto `US`. Con él se leen los teléfonos escritos sin código de país.                                                                                                    |
| `timezone`   | text          | IANA, de la lista `TIMEZONES` de `@app/shared`. Por defecto `America/New_York`.                                                                                                                      |
| `created_by` | uuid → users? | `SET NULL` si se borra la persona.                                                                                                                                                                   |

### business_members

| Columna       | Tipo              | Notas                                   |
| ------------- | ----------------- | --------------------------------------- |
| `business_id` | uuid → businesses | Cascada.                                |
| `user_id`     | uuid → users      | Cascada. Índice.                        |
| `role`        | text              | `owner` \| `admin` \| `member` (CHECK). |

Único: (`business_id`, `user_id`). Regla de la API: cada negocio tiene al menos un `owner`.

### business_invitations

| Columna       | Tipo              | Notas                                                          |
| ------------- | ----------------- | -------------------------------------------------------------- |
| `business_id` | uuid → businesses | Cascada. Índice.                                               |
| `email`       | text              | En minúsculas. Índice.                                         |
| `role`        | text              | Rol con el que entra (CHECK).                                  |
| `token_hash`  | text              | SHA-256 del token del enlace. Único. El token nunca se guarda. |
| `status`      | text              | `pending` \| `accepted` \| `revoked` \| `expired` (CHECK).     |
| `invited_by`  | uuid → users?     | `SET NULL`.                                                    |
| `accepted_by` | uuid → users?     | `SET NULL`.                                                    |
| `expires_at`  | timestamptz       | 7 días después de crearla.                                     |
| `accepted_at` | timestamptz?      |                                                                |

Al reenviar a un mismo correo, la invitación pendiente anterior pasa a `revoked`. El cron diario pasa a `expired` las pendientes vencidas.

## Fuera de `public`

- `drizzle.__drizzle_migrations`: registro de migraciones aplicadas (lo maneja Drizzle).
