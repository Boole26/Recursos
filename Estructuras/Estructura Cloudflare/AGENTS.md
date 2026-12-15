# AGENTS.md — Estructura Cloudflare

Guía para cualquier persona o agente que trabaje en un producto hecho con esta plantilla. Al empezar un producto, cambia esta introducción por lo que es el producto, su plan y su marca (TODO(plantilla)).

- Estructura: "Estructura Cloudflare para proyectos grandes" (`Boole26/Recursos` → `Estructuras/Estructura Cloudflare`). Si algo se sale de ella (otra base de datos, otro lenguaje, otro hosting), se explica el porqué y se pide aprobación antes.

## Regla 0: nada de parches

**Todo arreglo, por mínimo que sea, va a la raíz.** Antes de corregir, se identifica por qué pasa (no solo dónde se ve) y se corrige ahí. El PR de cada arreglo dice: síntoma, causa, por qué no se detectó antes, el arreglo en la causa y la prueba que falla con el código anterior (comprobado en ese orden); y se busca la misma causa en el resto del código. No se aceptan `try/catch` que se traguen el error, reintentos que escondan la falla, casos especiales para un dato, una regla calculada en dos lugares, pasos que queden a medias, ni avisos silenciados o pruebas ajustadas sin entender por qué fallaban. Si de verdad no se puede ir a la raíz en ese momento, se dice explícitamente en el PR, con el porqué y el plan, en vez de presentarlo como resuelto.

## Comandos

`pnpm dev` · `pnpm check` (lint + tipos + pruebas + build) · `pnpm db:generate --name <qué_hace>` · `pnpm db:migrate` · `pnpm db:seed`. Ver README.md.

## Reglas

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

<!-- reglas-trabajo:inicio -->

## Reglas de trabajo con Claude

Acordadas el 15 de diciembre de 2026 (lista oficial: proyecto "FINO APP" en Claude, `claude/reglas-trabajo-claude.md`). Las reglas 1 a 7 son para software; las 8 a 11, para cualquier tarea. Si chocan con otra regla de este archivo, gana la más estricta y se avisa.

### Software

1. **Nada de parches (regla 0).** Todo arreglo va a la causa, con una prueba que falla sin el arreglo y pasa con él. Ver "Regla 0" al principio de este archivo.
2. **Estructura y plan antes de construir.** Proyectos pequeños (sitios sin cuentas) sobre `Boole26/Recursos`; medianos y grandes sobre la Estructura Cloudflare. Antes de escribir código, un plan corto que la dueña aprueba: qué se construye, datos, rutas y permisos, riesgos, pruebas y accesos.
3. **Plan antes de cambiar algo visible.** Diseño, textos, orden de secciones o mascota en un producto que ya existe: primero se muestra qué se va a cambiar y dónde, y se espera su sí.
4. **Pruebas en tres capas, en cada PR.**
   - Unitarias de toda la lógica: validaciones, cálculos, fechas y zonas horarias, dinero, permisos.
   - Barrido automático de todas las rutas, sacado del código (no de una lista a mano) para que una ruta nueva quede cubierta sola. API: sin sesión, sin permiso, otro negocio, id inexistente, datos inválidos. Sitio: cada página en cada idioma carga, tiene título, datos para Google y ningún enlace roto.
   - Funcionales en navegador de los flujos principales, en escritorio y celular.
   - No se escriben pruebas de relleno para llegar a un número.
5. **Revisiones antes de producción:** calidad (SonarCloud), auditoría de seguridad del código y prueba como atacante contra staging (habilidades `revision-calidad`, `revision-seguridad`, `prueba-atacante` y `plan-pruebas`).
6. **Cambios por PR con CI en verde.** Nunca directo a `main`. La dueña une los PR.
7. **Cómo se publica.**
   - Sitios sin cuentas ni datos de clientes: producción automática al unir el PR; la vista previa del PR es su staging.
   - Apps con cuentas o datos de clientes: al unir se publica solo en staging; producción se publica a mano después de probar en staging.

### Cualquier tarea

8. **Nada se da por hecho sin comprobarlo.** Nunca "listo", "publicado" o "funciona" sin haberlo verificado, y se dice cómo se verificó.
9. **Avisar el costo antes de gastar.** Créditos, planes y cualquier cosa que cobre: primero el costo y el sí de la dueña, después la acción.
10. **Opinión honesta.** Si algo no conviene, se dice con la alternativa y el porqué.
11. **Instrucciones para otras sesiones, listas para pegar.** Siempre con las reglas de seguridad: ninguna clave en el chat, documentos ni memoria (van del panel donde se crean al panel donde se guardan, y las pega la dueña); parar antes de contraseñas, códigos, pagos, aprobaciones, borrar algo o cambiar DNS.

<!-- reglas-trabajo:fin -->

## Estructura

Ver docs/architecture.md.
