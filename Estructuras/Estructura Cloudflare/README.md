# Estructura Cloudflare

Plantilla de Boole para **proyectos medianos y grandes**: apps con cuentas, datos de clientes, varios negocios, pagos, integraciones o tareas programadas. Se extrajo de `Boole26/fino-app` (Finosaurio) cuando su fase 1 funcionó de punta a punta (cuentas, negocios, equipo, despliegue).

Ya trae, probado: registro con verificación de correo, contraseña olvidada, negocios con varios miembros y roles (dueño, administrador, miembro), invitaciones por correo, aislamiento entre negocios, límites de peticiones, correos bilingües y despliegue a staging y producción.

## Cómo está hecho

Un monorepo con tres paquetes y **un solo Worker de Cloudflare** que sirve las pantallas y la API en el mismo dominio:

```
apps/web         React + Vite + SCSS (pantallas)
apps/api         Worker: Hono (API /api/*), Better Auth, Drizzle, Cron
packages/shared  Zod, tipos del contrato de la API y textos ES/EN
```

Base de datos: PostgreSQL 17 en **Neon**, conectada por **Hyperdrive**. Módulos de la API con seis piezas (routes → controller → service → repository, más model y validator). Detalle en [docs/architecture.md](docs/architecture.md). Reglas para trabajar en el repositorio: [AGENTS.md](AGENTS.md), empezando por la **regla 0: nada de parches**.

## Empezar un producto nuevo

### 1. Copiar la plantilla

1. Crea el repositorio del producto en GitHub (privado) y copia el contenido de esta carpeta a su raíz.
2. Renombra `@app/*` al nombre del producto si quieres (por ejemplo `@koati/*`) en todo el repositorio.
3. Busca `TODO(plantilla)` y llena cada uno: nombre del Worker y dominios (`apps/api/wrangler.jsonc`, `.github/workflows/deploy.yml`), marca de la web (`apps/web/src/styles/_variables.scss`, `shared/components/brand/`, `public/favicon.svg`, `index.html`, `layouts/auth-layout`), textos (`apps/web/src/core/i18n/es.ts` y `en.ts`, `packages/shared/src/i18n`), plantilla de correos (`apps/api/src/integrations/email/template.ts`), inicio (`features/dashboard`) y cuentas en `docs/deployment.md`. También el `name` y `description` de los `package.json`.

### 2. Crear las cuentas (las crea la dueña del producto; nadie comparte claves por chat)

1. **Cloudflare** de la empresa con el plan **Workers Paid** (US$5/mes) desde el día uno: el hash de contraseñas no cabe en los 10 ms de CPU del plan gratis (error 1102 al entrar).
2. **Neon**: un proyecto con PostgreSQL 17 y dos ramas, `main` (producción) y `staging`.
3. **Resend** con un subdominio de correo propio (por ejemplo `correo.<dominio>`) verificado.
4. **Dominio** en Cloudflare. Usa dominios de **un solo nivel** para la app: `mi.<dominio>` y `mi-staging.<dominio>` (el certificado gratis no cubre `staging.app.<dominio>`, y los `.app` exigen HTTPS).

### 3. Hyperdrive, rate limiters y token

1. Crea **dos configuraciones de Hyperdrive** (staging y producción) con la cadena **directa** de Neon (sin `-pooler`) y la **caché desactivada**: con caché, una lectura justo después de guardar puede devolver el dato viejo. Pon sus ids en `apps/api/wrangler.jsonc`.
2. Pon `namespace_id` únicos por cuenta a los rate limiters de cada entorno (`AUTH_RATE_LIMITER`, `API_RATE_LIMITER`). Usa siempre el **Rate Limiting de Cloudflare**, no el de Better Auth: la memoria del Worker no se comparte entre instancias.
3. Crea el token de Cloudflare para el CI con los permisos de [docs/deployment.md](docs/deployment.md) → "Secretos y variables".

### 4. GitHub

1. Entornos `staging` y `production` (solo rama `main`).
2. Secretos: `CLOUDFLARE_API_TOKEN` y `SONAR_TOKEN` (repositorio), `DATABASE_URL` y `RESEND_API_KEY` (cada entorno). Variable `CLOUDFLARE_ACCOUNT_ID`. El secreto de Better Auth **no se crea a mano**: lo genera el primer despliegue de cada entorno y nadie lo ve.
3. **Protege `main`** (Settings → Branches → Add rule): PR obligatorio, sin aprobaciones (la dueña une sus propios PR), checks obligatorios `Lint, tipos, pruebas y build` y `SonarCloud Code Analysis`, rama al día, sin bypass, sin force push ni borrado. Los checks solo se pueden elegir después de que corrieron una vez: abre primero un PR.
4. Conecta el repositorio en **SonarQube Cloud** con el análisis automático **apagado** (Administration › Analysis Method): el análisis lo hace el CI con cobertura. Cambia la llave y la organización en `sonar-project.properties` (TODO(plantilla)) y crea el token para `SONAR_TOKEN`.

### 5. Primera migración y primer despliegue

```bash
pnpm install
pnpm db:generate --name create_auth_and_businesses   # la primera migración, desde el esquema
pnpm check                                            # lint, tipos, pruebas y build en verde
```

Sube todo por PR. Al unirlo, el CI migra la rama `staging` de Neon y publica en `mi-staging.<dominio>`. Producción se publica a mano (Actions → Deploy → Run workflow). Anota la migración en `docs/data-dictionary.md`.

## Empezar en tu computadora

Necesitas Node 22, pnpm 10 y PostgreSQL (16 o 17).

```bash
pnpm install
createdb app_dev && createdb app_test           # con el usuario de la conexión local
cp apps/api/.dev.vars.example apps/api/.dev.vars
pnpm db:migrate                                 # crea las tablas en app_dev
pnpm db:seed                                    # demo@example.test / Demo2026!
pnpm dev                                        # web :5173 + Worker :8787
```

La conexión local por defecto es `postgres://app:app@localhost:5432/app_dev` (en `apps/api/wrangler.jsonc`). En local los correos no se envían: el enlace aparece en la consola.

## Comandos

| Comando                              | Qué hace                                                 |
| ------------------------------------ | -------------------------------------------------------- |
| `pnpm dev`                           | Web (Vite) y Worker (Wrangler) en modo desarrollo        |
| `pnpm check`                         | Todo lo que exige el CI: lint, tipos, pruebas y build    |
| `pnpm test`                          | Pruebas de los tres paquetes (la API usa `app_test`)     |
| `pnpm db:generate --name <qué_hace>` | Crea la migración SQL después de cambiar el esquema      |
| `pnpm db:migrate`                    | Aplica migraciones a `DATABASE_URL` (por defecto, local) |
| `pnpm db:seed`                       | Datos de prueba (solo base local)                        |
| `pnpm format`                        | Formatea con Prettier                                    |

## Lo que aprendimos en Finosaurio (para no repetirlo)

- **Nada de parches: todo arreglo va a la raíz,** con una prueba que falla con el código anterior (regla 0 de `AGENTS.md`).
- **Una operación que guarda varias cosas va en una sola llamada y una sola transacción** en la API; la web usa lo que responde la API en vez de hacer pasos extra que pueden fallar a medias.
- **Teléfonos en E.164** con el país del negocio, y **"hoy" con la zona horaria del negocio** calculado en la API: nunca con el reloj del teléfono.
- **Dominios de un solo nivel,** **caché de Hyperdrive apagada,** **Workers Paid** y **Rate Limiting de Cloudflare** (ver arriba).
- **El secreto de Better Auth lo genera el despliegue** una sola vez.
- **GitHub Pro no tiene "Required reviewers"** en repositorios privados: producción se publica a mano con confirmación escrita.
- **Pruebas de la API en Node contra PostgreSQL real** (ver `docs/architecture.md` → Pruebas).
- Versiones fijadas exactas en todos los `package.json`.

## Documentos

- [AGENTS.md](AGENTS.md): reglas para quien trabaje en el repositorio (personas o agentes).
- [docs/architecture.md](docs/architecture.md): piezas, flujo de una petición, módulos y decisiones.
- [docs/api.md](docs/api.md): rutas de la API.
- [docs/data-dictionary.md](docs/data-dictionary.md): tablas y columnas.
- [docs/deployment.md](docs/deployment.md): cuentas, secretos, despliegue, respaldos y qué hacer si algo falla.
- [docs/naming-conventions.md](docs/naming-conventions.md): nombres de archivos, tablas, rutas y textos.
