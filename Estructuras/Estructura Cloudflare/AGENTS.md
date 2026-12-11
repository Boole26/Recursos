# AGENTS.md — Estructura Cloudflare

Guía para cualquier persona o agente que trabaje en un producto hecho con esta plantilla. Al empezar un producto, cambia esta introducción por lo que es el producto, su plan y su marca (TODO(plantilla)).

- Estructura: "Estructura Cloudflare para proyectos grandes" (`Boole26/Recursos` → `Estructuras/Estructura Cloudflare`). Si algo se sale de ella (otra base de datos, otro lenguaje, otro hosting), se explica el porqué y se pide aprobación antes.

## Comandos

`pnpm dev` · `pnpm check` (lint + tipos + pruebas + build) · `pnpm db:generate --name <qué_hace>` · `pnpm db:migrate` · `pnpm db:seed`. Ver README.md.

## Reglas

0. **Nada de parches: todo arreglo, por mínimo que sea, va a la raíz.** Antes de corregir, se identifica por qué pasa (no solo dónde se ve) y se corrige ahí. El PR de cada arreglo dice: síntoma, causa, por qué no se detectó antes, el arreglo en la causa y la prueba que falla con el código anterior (comprobado en ese orden); y se busca la misma causa en el resto del código. No se aceptan `try/catch` que se traguen el error, reintentos que escondan la falla, casos especiales para un dato, una regla calculada en dos lugares, pasos que queden a medias, ni avisos silenciados o pruebas ajustadas sin entender por qué fallaban. Si de verdad no se puede ir a la raíz en ese momento, se dice explícitamente en el PR, con el porqué y el plan, en vez de presentarlo como resuelto.
1. **Antes de entregar:** `pnpm check` sin errores, SonarCloud en verde, auditoría de seguridad del código y revisión como atacante contra staging antes de producción. Todo cambio entra por PR a `main` (protegida: CI y SonarCloud obligatorios); la dueña del producto une los PR y el merge publica en staging solo. Producción se publica a mano.
2. **Módulos de la API con seis piezas:** `routes → controller → service → repository`, más `model` (de fila a DTO) y `validator` (schemas de `@app/shared`). Un controller nunca consulta la base; un repository nunca decide reglas. Ver docs/architecture.md.
3. **Aislamiento entre negocios (lo más importante).** Toda ruta de un negocio pasa por `requireBusiness` y **todo repositorio filtra por `business_id`**. Cada módulo nuevo trae pruebas de que un negocio no ve ni toca datos de otro (ver `tests/integration/businesses.test.ts`).
4. **Contrato compartido.** Lo que entra se valida con los schemas de `packages/shared/src/schemas`; lo que sale cumple los tipos de `packages/shared/src/types`. La web usa los mismos.
5. **Base de datos:** el esquema se cambia en `apps/api/src/db/schema/` (una tabla por archivo), luego `pnpm db:generate --name …`, se revisa el SQL y se actualiza `docs/data-dictionary.md` en el mismo PR. Nunca se edita una migración aplicada. Agrega antes de quitar (el CI migra antes de publicar el código nuevo).
6. **Nada largo dentro de una petición.** Más de unos segundos → Cola, Workflow o Cron (`apps/api/src/jobs/`). Todo job se puede repetir sin duplicar efectos.
7. **Integraciones externas** (Meta, WhatsApp, Stripe, IA, correo) solo desde `apps/api/src/integrations/`.
8. **Secretos** nunca en el código ni en el repositorio: local en `apps/api/.dev.vars`; staging y producción los pone el despliegue. Ver docs/deployment.md.
9. **Bilingüe siempre.** Ningún texto visible escrito en un componente: va en `apps/web/src/core/i18n/es.ts` y `en.ts` (mismas claves). Correos, roles y errores en `packages/shared/src/i18n`. El inglés se adapta; tuteamos.
10. **Estilos solo desde tokens** (`apps/web/src/styles/_variables.scss`, copia del Brandbook del producto): `var(--ink)`, `var(--primary)`, `$space-*`, `$radius-*`. Nada de colores sueltos; contraste AA (si el acento no cumple como texto sobre claro, se usa su variante de texto).
11. **Correos** siempre con la plantilla de marca (`integrations/email/template.ts`): HTML + texto, en el idioma de la persona.
12. **Logs sin datos personales:** ids sí; correos, nombres y tokens no (`utils/log.ts`).
13. **Fechas en la zona horaria del negocio.** "Hoy", "vencido" y los resúmenes los calcula la API con `businesses.timezone`; la web muestra y captura horas en esa misma zona. Nunca se decide "hoy" con el reloj del teléfono.
14. **Teléfonos en E.164** (`+14045550199`), normalizados en la API con `normalizePhone` y el país del negocio. La base lo exige con un CHECK.
15. **Rutas de la web** en `apps/web/src/app/router/routes.ts` (`paths.x`); nunca una URL a mano.
16. **Límites de peticiones** con el Rate Limiting de Cloudflare (`middlewares/rate-limit.ts`). La clave de un límite nunca sale de un dato sin comprobar.

## Estructura

Ver docs/architecture.md.
