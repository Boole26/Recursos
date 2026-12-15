# Arquitectura

## Piezas

```
Navegador ──► mi.example.com (Cloudflare)
               │
               ├─ /, /login, /settings/…  → Static Assets (apps/web/dist). No pasa por el Worker.
               │
               └─ /api/*  → Worker "mi-producto" (apps/api)
                              ├─ Hono: middlewares + módulos
                              ├─ Better Auth (/api/auth/*)
                              ├─ Drizzle ──► Hyperdrive ──► PostgreSQL 17 (Neon, us-east-1)
                              ├─ Rate Limiting de Cloudflare
                              ├─ Resend (correos desde correo.example.com)
                              └─ Cron diario (jobs/cron)
```

- **Un solo Worker por producto.** Sirve pantallas y API en el mismo dominio: sin CORS, cookies simples, un solo despliegue. Las pantallas se sirven como archivos estáticos (`run_worker_first: ["/api/*"]`), así que solo `/api/*` cuenta como petición del Worker.
- **Hyperdrive** mantiene un pool global de conexiones a Neon. El Worker abre un pool pequeño por petición (`db/client.ts`) y lo cierra al terminar sin bloquear la respuesta.
- **Better Auth** es una librería: las tablas `users`, `sessions`, `accounts` y `verifications` viven en nuestra base. Contraseñas con scrypt nativo de Workers; sesión en cookie `httpOnly` con caché de 5 min en cookie firmada para no consultar la base en cada petición.

## Repositorio

```
mi-producto/
├── apps/
│   ├── web/                      # React + Vite + SCSS
│   │   └── src/
│   │       ├── app/              # App, router (routes.ts, guards.tsx)
│   │       ├── core/             # api/ (cliente y Better Auth), i18n/, session/
│   │       ├── layouts/          # auth-layout, app-layout
│   │       ├── features/<x>/pages/<página>/   # auth, onboarding, dashboard, settings, invitations
│   │       ├── shared/           # components/, hooks/, forms/
│   │       └── styles/           # tokens del Brandbook
│   └── api/                      # Worker
│       ├── src/
│       │   ├── index.ts          # exporta fetch y scheduled
│       │   ├── app.ts            # createApp(): middlewares y rutas /api/*
│       │   ├── config/           # bindings.ts (tipos), env.ts (lee y valida), worker-configuration.d.ts (generado)
│       │   ├── middlewares/      # context, request-log, auth, business, rate-limit, validate, error, not-found
│       │   ├── modules/          # auth, users, businesses, members, invitations, system
│       │   ├── jobs/cron/        # tareas programadas (queues/ y workflows/ llegan en fase 2-3)
│       │   ├── integrations/     # email/ (Resend + plantilla de marca)
│       │   ├── db/               # client.ts, schema/ (una tabla por archivo)
│       │   └── utils/            # errors, log, tokens
│       ├── database/             # migrations/, seeds/, scripts/
│       ├── scripts/              # ayudas de despliegue
│       ├── tests/integration/    # pruebas contra PostgreSQL real
│       └── wrangler.jsonc        # Worker, bindings y entornos
├── packages/shared/src/          # schemas/ (Zod), types/ (contrato), constants/, i18n/
├── docs/
└── .github/workflows/            # ci.yml, deploy.yml
```

## Una petición, paso a paso

`GET /api/businesses/current/members` con cookie y `X-Business-Id`:

1. **context**: id de la petición, configuración validada (`config/env.ts`), base de datos, correo y Better Auth.
2. **request-log**: una línea JSON al terminar (método, ruta, status, ms, negocio; sin datos personales).
3. **secureHeaders** y **csrf** (rechaza formularios de otros sitios). **bodyLimit**: un cuerpo de más de 100 KB (`MAX_BODY_BYTES` en `app.ts`) se rechaza con 413 antes de leerlo.
4. **requireUser**: sesión válida → `c.var.user`.
5. **rate-limit**: 300 peticiones/min por persona (`API_RATE_LIMITER`); 10/min por IP en las rutas sensibles de `/api/auth`.
6. **requireBusiness**: la persona pertenece al negocio del encabezado → `c.var.businessId` y `c.var.role`. Si no, 403 (igual si el negocio no existe).
7. **requireRole** (si la ruta lo pide).
8. **validate**: Zod con los schemas de `@app/shared` → 422 con `fields`.
9. **controller → service → repository** → respuesta JSON.
10. **error**: cualquier `AppError` se vuelve `{ error: { code, message, fields? } }`; lo inesperado se registra y responde 500 genérico.

## Un módulo de la API

Las mismas seis piezas de la Estructura Node de Recursos:

| Archivo           | Hace                                                           | No hace             |
| ----------------- | -------------------------------------------------------------- | ------------------- |
| `x.routes.ts`     | Rutas Hono, middlewares de permisos y validación               | Reglas ni consultas |
| `x.controller.ts` | Lee contexto y entrada, llama al service, responde             | Consultar la base   |
| `x.service.ts`    | Reglas del negocio, transacciones, correos                     | SQL directo         |
| `x.repository.ts` | Consultas Drizzle, **siempre con `business_id`**               | Decidir reglas      |
| `x.model.ts`      | Convierte filas en DTOs del contrato (`@app/shared/types`)     |                     |
| `x.validator.ts`  | Exporta los schemas de `@app/shared/schemas` que usa el módulo |                     |

Módulos de la fase 1:

- **auth**: Better Auth (`auth.config.ts`), correos de cuenta (`auth.service.ts`) y montaje con límite de intentos (`auth.routes.ts`). No tiene controller/repository/model propios: esas piezas las da la librería.
- **users**: `/api/me` (mis datos y negocios; cambiar nombre e idioma).
- **businesses**: crear (quien crea es dueño), listar los míos, ver/editar el activo.
- **members**: equipo del negocio activo; roles y reglas (nunca sin dueño, bloqueo `FOR UPDATE` contra cambios simultáneos).
- **invitations**: invitar por correo (token aleatorio, solo se guarda su SHA-256, vale 7 días), ver la invitación (público) y aceptarla (con sesión y el mismo correo verificado).
- **system**: `/api/health` y `/api/config`.

### Roles

| Acción                     | owner |     admin     | member |
| -------------------------- | :---: | :-----------: | :----: |
| Ver el negocio y el equipo |   ✓   |       ✓       |   ✓    |
| Editar el negocio          |   ✓   |       ✓       |        |
| Invitar                    |   ✓   | ✓ (no dueños) |        |
| Anular invitaciones        |   ✓   |       ✓       |        |
| Cambiar roles              |   ✓   |               |        |
| Quitar a alguien           |   ✓   | solo miembros |        |
| Salirse                    |  ✓*   |       ✓       |   ✓    |

\* Un negocio nunca se queda sin dueño.

## La web

- **Sesión** (`core/session/session.tsx`): carga `/api/me`, guarda el negocio activo en el navegador y lo manda en `X-Business-Id`.
- **Rutas** (`app/router`): `GuestOnly` (entrar/registro), `RequireAuth`, `RequireBusiness` (si no hay negocio, lleva a crear el primero).
- **Formularios** (`shared/forms/use-form.ts`): validan con los schemas compartidos y muestran errores traducidos de la web o de la API.
- **Idioma** (`core/i18n`): guardado en el navegador; con sesión se sincroniza con `users.locale`, que también decide el idioma de los correos.

## Pruebas

- **API** (`apps/api/tests/integration`): la misma app Hono del Worker contra un **PostgreSQL real** (`app_test`, que se vacía y migra al empezar). Cubren registro y verificación, contraseña, CSRF, negocios, **aislamiento entre negocios**, invitaciones, roles y el cron.
- **Web**: Vitest + Testing Library.
- **Shared**: los schemas.
- **Cobertura y SonarQube Cloud:** el CI corre `pnpm test:coverage` (lcov de los tres paquetes) y manda el análisis a SonarQube Cloud, que espera el veredicto de la puerta de calidad (`sonar-project.properties`). Fuera de la cobertura, por decisión: las pantallas `.tsx` y los textos de i18n; la lógica `.ts` de la web sí cuenta.

Decisión: las pruebas de la API corren en Node y no dentro de `@cloudflare/vitest-pool-workers` (como proponía el documento de la estructura). `vitest-pool-workers` todavía exige Vitest 4.1 y simular Hyperdrive contra un PostgreSQL real dentro del pool añade piezas frágiles; correr la app Hono en Node da pruebas rápidas contra una base de verdad. El runtime real de Workers se prueba con `pnpm dev` (workerd local) y el `/api/health` al final de cada despliegue. Cuando un módulo use colas, KV o Durable Objects, sus pruebas sí irán en `vitest-pool-workers`.

## Decisiones de la fase 1

| Decisión                                                                                                                                                        | Por qué                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La web y la API se construyen por separado (Vite construye `apps/web/dist`; Wrangler publica el Worker con esos archivos) en lugar de `@cloudflare/vite-plugin` | Cada paquete se construye y prueba solo; el resultado en Cloudflare es el mismo (un Worker, un dominio).                                                                                    |
| Contrato con tipos compartidos en vez del cliente RPC de Hono                                                                                                   | El cliente RPC obliga a la web a cargar los tipos del Worker (Hyperdrive, RateLimit), que chocan con los del navegador. Los tipos en `@app/shared` son explícitos y los usan los dos lados. |
| Negocio activo por encabezado `X-Business-Id`, no en la sesión                                                                                                  | Permite dos pestañas con negocios distintos y no necesita escribir en la base al cambiar.                                                                                                   |
| Verificación de correo obligatoria                                                                                                                              | Las invitaciones se aceptan por correo; un correo sin verificar podría tomar una invitación ajena.                                                                                          |
| Rate limiting de Cloudflare en vez del de Better Auth                                                                                                           | La memoria del Worker no se comparte entre instancias.                                                                                                                                      |
| Hono 4.13 (no 5.0)                                                                                                                                              | Hono 5 salió hace días; Better Auth y la documentación de Cloudflare siguen en 4.                                                                                                           |
