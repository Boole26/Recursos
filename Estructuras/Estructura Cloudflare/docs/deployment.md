# Despliegue y operación

## Cuentas y recursos

TODO(plantilla): llena esta tabla con las cuentas y recursos del producto (sin claves).

| Servicio   | Cuenta                | Recursos del producto                                                                                     |
| ---------- | --------------------- | --------------------------------------------------------------------------------------------------------- |
| Cloudflare | Correo y Account ID   | Workers `<producto>` y `<producto>-staging`; Hyperdrive de producción y de staging (ids); dominio         |
| Neon       | Correo y organización | Proyecto, región, base. Ramas `main` (producción) y `staging`                                             |
| Resend     | Correo                | Subdominio de correo verificado, remitente y dirección de respuestas                                      |
| GitHub     | Organización          | Repositorio; entornos `staging` y `production` (solo rama `main`); `main` protegida con los checks del CI |

**Plan de Workers:** se necesita **Workers Paid** (US$5/mes) en la cuenta de Cloudflare. Entrar y registrarse usa scrypt para las contraseñas (~100 ms de CPU) y el plan gratis corta a los 10 ms. Con el plan gratis, entrar falla con el error 1102.

## Secretos y variables

| Nombre                  | Dónde                             | Para qué                                                                                                                                                                                                 |
| ----------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | GitHub → secreto del repositorio  | Token "<producto> CI": Workers Scripts, Hyperdrive, KV (editar), Account Settings (leer); Workers Routes y DNS solo del dominio del producto                                                             |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub → variable del repositorio |                                                                                                                                                                                                          |
| `DATABASE_URL`          | GitHub → secreto de cada entorno  | Cadena directa (sin `-pooler`) de la rama de Neon de ese entorno. Solo para migrar desde el CI                                                                                                           |
| `RESEND_API_KEY`        | GitHub → secreto de cada entorno  | El despliegue la copia al Worker                                                                                                                                                                         |
| `SONAR_TOKEN`           | GitHub → secreto del repositorio  | Token de SonarQube Cloud (My Account › Security) para el análisis con cobertura del CI. Requiere el análisis automático apagado en el proyecto (Administration › Analysis Method). Si falta, el CI falla |
| `BETTER_AUTH_SECRET`    | Secreto del Worker (Cloudflare)   | Lo **genera el primer despliegue** de cada entorno (`scripts/prepare-secrets.mjs`) y no se vuelve a tocar. Nadie lo ve. Cambiarlo cierra todas las sesiones                                              |
| `APP_VERSION`           | Variable que pone el despliegue   | Primeros 7 caracteres del commit; aparece en `/api/health`                                                                                                                                               |

Lo que no es secreto (`APP_URL`, `EMAIL_FROM`, ids de Hyperdrive, dominios) está en `apps/api/wrangler.jsonc`.

## Cómo se publica

`.github/workflows/deploy.yml`, siempre en este orden: **CI → migraciones → build de la web → Worker con secretos → prueba `/api/health`** (debe responder `ok` con el commit nuevo).

- **Staging** (`mi-staging.example.com`): automático con cada push o merge a `main`.
- **Producción** (`mi.example.com`): a mano.
  1. GitHub → repositorio del producto → **Actions** → **Deploy** → **Run workflow**.
  2. Rama `main`, entorno **production**, y en la confirmación escribe **`produccion`**.
  3. Espera la palomita verde. El enlace del entorno aparece en el resumen.

El primer despliegue de cada entorno crea el Worker, el dominio y el certificado; el certificado puede tardar unos minutos en quedar listo.

## Si algo sale mal

| Síntoma                                                     | Qué hacer                                                                                                                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La prueba final falla o la app da error después de publicar | Cloudflare → Workers & Pages → `mi-producto` (o `-staging`) → **Deployments** → la versión anterior → **Rollback**. Luego revisa **Logs** (Workers Logs) filtrando `level = error`. |
| Falló el paso de migraciones                                | No se publicó nada nuevo. Lee el error en Actions, corrige con una migración nueva (nunca editando la aplicada) y vuelve a correr.                                                  |
| Hyperdrive o las migraciones no conectan                    | Revisa que la cadena no tenga `-pooler` y prueba sin `&channel_binding=require` (en Hyperdrive y en `DATABASE_URL`).                                                                |
| Datos raros después de guardar (como si no se guardara)     | Revisa que la **caché de Hyperdrive esté desactivada** en las dos configuraciones (Hyperdrive → Settings → Caching).                                                                |
| Entrar da error 1102 o "Worker exceeded CPU"                | Falta el plan Workers Paid (ver arriba).                                                                                                                                            |
| No llegan los correos                                       | Resend → Emails (ver estado y rebotes). En Workers Logs busca `email.send_failed`. Revisa que `correo.example.com` siga "Verified".                                                 |
| Hay que deshacer datos                                      | Neon → proyecto del producto → rama → **Restore** a un momento anterior (primero en una rama nueva para revisar).                                                                   |

## Respaldos

Neon guarda el historial de cada rama y permite restaurar a un momento anterior. En el plan gratis esa ventana es corta (horas): **antes del primer cliente real, sube el proyecto al plan Launch** para tener días de historial, y prueba una restauración en una rama aparte una vez al mes.

## Desarrollo local

Ver README.md. Resumen: PostgreSQL local con `app_dev` y `app_test`, `apps/api/.dev.vars` con `BETTER_AUTH_SECRET`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`. Los correos salen en la consola de `pnpm dev`.

## Registros

Workers Logs está activo (`observability.enabled`). Cada petición deja una línea JSON `event: "request"` con `requestId`, ruta, status, ms, `businessId` y `userId`, nunca correos ni nombres. Errores inesperados: `event: "unhandled_error"`. Cron: `event: "cron.daily_cleanup"` (3:17 a. m. hora del Este).
