# AGENTS.md — Proyecto Angular

Plantilla de reglas para un proyecto con la Estructura Angular de `Boole26/Recursos`. Se copia a la raíz del proyecto y se completa con lo propio del producto (qué es, comandos, enlaces). Vale para cualquier persona o agente que trabaje en el repositorio; si el proyecto tiene `CLAUDE.md`, solo importa este archivo.

El árbol de carpetas está en `ESTRUCTURA.md`. Si algo se sale de la estructura (otra base de datos, otro lenguaje, otro hosting), se explica el porqué y se pide aprobación antes de usarlo.

## Regla 0: nada de parches

**Todo arreglo, por mínimo que sea, va a la raíz.** Antes de corregir se identifica por qué pasa (no solo dónde se ve) y se corrige ahí.

1. **Síntoma:** qué se ve y dónde.
2. **Causa:** la regla, el dato o el diseño que lo provoca, no la línea donde explota.
3. **Por qué no se detectó antes:** qué prueba o revisión faltaba.
4. **Arreglo en la causa.** Si toca la base de datos, con una migración que convierte los datos existentes sin perder ninguno.
5. **Prueba que falla sin el arreglo y pasa con él,** comprobado en ese orden.
6. **Lo mismo en otros lugares:** se busca la misma causa en el resto del código.

No se aceptan: un `try/catch` que se trague el error, reintentos o esperas que escondan la falla, casos especiales para un dato, una regla calculada distinto en dos lugares, pasos que puedan quedar a medias (lo que se guarda junto va en una transacción), silenciar un aviso del linter o de Sonar sin entenderlo, ni ajustar o saltar una prueba para que pase.

Si de verdad no se puede ir a la raíz en ese momento, se dice explícitamente en el PR, con el porqué y el plan. Nunca se presenta como resuelto.

## Flujo de trabajo

- **Nada va directo a `main`.** Cada cambio en su rama y por Pull Request, con la CI y SonarCloud en verde. La dueña del proyecto une los PR.
- El PR dice qué cambia, por qué y cómo se probó (comandos y resultado). Si es un arreglo, sigue los seis pasos de la regla 0.
- Antes de decir "terminado": lint, formato y tipos en verde; pruebas unitarias y de integración; revisión de calidad (SonarCloud); auditoría de seguridad del código; y, si el proyecto tiene servidor, revisión como atacante contra staging antes de producción.
- Producción se publica a mano.
- **Secretos** nunca en el código, el repositorio, el chat ni los documentos: los ejemplos van en `.env.example` con valores falsos.

## Comandos

`npm start` · `npm run lint` · `npm test` · `npm run build` · `docker compose up --build`. Antes de entregar: lint, pruebas y build sin errores.

## Reglas

1. **Cada página en su feature:** `src/app/features/<feature>/pages/`, con sus `components/`, `services/`, `models/` y su `<feature>.routes.ts`. Lo que se reusa va a `shared/`; lo de toda la app a `core/`.
2. **Rutas** en `app.routes.ts` y en el `.routes.ts` de cada feature; protegidas con `auth.guard.ts`. Nunca una URL a mano.
3. **HTTP solo desde servicios** (`*-api.service.ts`); sesión y errores en `core/interceptors/`. Ningún componente llama a `HttpClient` directo.
4. **Configuración** desde `public/config.json` con `app-config.initializer.ts`; nada de URLs ni llaves en el código.
5. **Bilingüe si el producto lo es:** textos en los archivos de traducción, mismas claves en cada idioma.
6. **Estilos solo desde tokens** (`src/styles/_variables.scss`). Contraste AA.
7. **Pruebas** de servicios, guards, interceptors, validadores y de los componentes con lógica.
8. **Encabezados de seguridad** en `docker/nginx.conf`: CSP, HSTS, `nosniff`, `frame-ancestors`.
