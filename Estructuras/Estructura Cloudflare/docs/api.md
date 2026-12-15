# API

Base: `/api`. JSON en las dos direcciones. Sesión por cookie (`app.session_token`, la pone Better Auth). Las rutas de un negocio llevan el encabezado **`X-Business-Id: <uuid>`**.

Errores: `{ "error": { "code": "…", "message": "…", "fields": { "campo": ["código_zod"] } } }`. Códigos en `packages/shared/src/constants` (`ERROR_CODES`) y su texto ES/EN en `packages/shared/src/i18n`.

| Status | code                            | Cuándo                                       |
| ------ | ------------------------------- | -------------------------------------------- |
| 400    | `business_required`             | Falta o no es válido `X-Business-Id`         |
| 401    | `unauthorized`                  | Sin sesión                                   |
| 403    | `forbidden`                     | No perteneces al negocio o tu rol no alcanza |
| 403    | `invitation_email_mismatch`     | La invitación es para otro correo            |
| 404    | `not_found`                     | No existe (dentro de tu negocio)             |
| 409    | `already_member` · `last_owner` | Ya está en el equipo · quedaría sin dueño    |
| 410    | `invitation_invalid`            | Invitación usada, anulada o vencida          |
| 413    | `payload_too_large`             | El cuerpo pasa de 100 KB                     |
| 422    | `validation_error`              | Datos inválidos (ver `fields`)               |
| 429    | `rate_limited`                  | Demasiadas peticiones                        |

## Sistema (público)

| Método | Ruta      | Respuesta                                                |
| ------ | --------- | -------------------------------------------------------- |
| GET    | `/health` | `{ ok, db, dbMs, version }` (503 si la base no responde) |
| GET    | `/config` | `PublicConfigDto`: `{ environment, appUrl, version }`    |

## Cuenta (`/api/auth/*`, Better Auth)

Las usa la web con `better-auth/react`. Las principales:

| Método | Ruta                           | Notas                                                                                                    |
| ------ | ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| POST   | `/auth/sign-up/email`          | `{ name, email, password, locale, callbackURL }`. Manda el correo de verificación. Límite 10/min por IP. |
| GET    | `/auth/verify-email?token=…`   | El enlace del correo. Verifica, abre sesión y redirige a `callbackURL`.                                  |
| POST   | `/auth/sign-in/email`          | `{ email, password }`. 403 `EMAIL_NOT_VERIFIED` (y reenvía el correo).                                   |
| POST   | `/auth/sign-out`               |                                                                                                          |
| POST   | `/auth/request-password-reset` | `{ email, redirectTo }`. Siempre 200 (no revela si existe).                                              |
| POST   | `/auth/reset-password`         | `{ token, newPassword }`. Cierra las demás sesiones.                                                     |
| GET    | `/auth/get-session`            |                                                                                                          |

## Yo (`/api/me`, con sesión)

| Método | Ruta  | Cuerpo               | Respuesta                                              |
| ------ | ----- | -------------------- | ------------------------------------------------------ |
| GET    | `/me` |                      | `MeDto`: `{ user, memberships: [{ business, role }] }` |
| PATCH  | `/me` | `{ name?, locale? }` | `UserDto`                                              |

## Negocios (con sesión)

| Método | Ruta                  | Quién        | Cuerpo                            | Respuesta                       |
| ------ | --------------------- | ------------ | --------------------------------- | ------------------------------- |
| GET    | `/businesses`         | cualquiera   |                                   | `MembershipDto[]`               |
| POST   | `/businesses`         | cualquiera   | `{ name, language?, timezone? }`  | 201 `MembershipDto` (rol owner) |
| GET    | `/businesses/current` | miembro      |                                   | `{ business, role }`            |
| PATCH  | `/businesses/current` | owner, admin | `{ name?, language?, timezone? }` | `BusinessDto`                   |

## Equipo (`X-Business-Id`)

| Método | Ruta                                  | Quién                                   | Cuerpo             | Respuesta                                                                           |
| ------ | ------------------------------------- | --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| GET    | `/businesses/current/members`         | miembro                                 |                    | `MemberDto[]`                                                                       |
| PATCH  | `/businesses/current/members/:id`     | owner                                   | `{ role }`         | `MemberDto`                                                                         |
| DELETE | `/businesses/current/members/:id`     | owner; admin a miembros; uno mismo      |                    | 204                                                                                 |
| GET    | `/businesses/current/invitations`     | owner, admin                            |                    | `InvitationDto[]` (pendientes)                                                      |
| POST   | `/businesses/current/invitations`     | owner, admin (solo owner invita owners) | `{ email, role? }` | 201 `InvitationDto`. Anula la pendiente anterior al mismo correo y manda el correo. |
| DELETE | `/businesses/current/invitations/:id` | owner, admin                            |                    | 204                                                                                 |

## Invitaciones (el enlace del correo)

| Método | Ruta                         | Quién                                   | Respuesta              |
| ------ | ---------------------------- | --------------------------------------- | ---------------------- |
| GET    | `/invitations/:token`        | público                                 | `InvitationPreviewDto` |
| POST   | `/invitations/:token/accept` | con sesión y el mismo correo verificado | `MembershipDto`        |
