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

## Flujo de trabajo

- **Nada va directo a `main`.** Cada cambio en su rama y por Pull Request, con la CI y SonarCloud en verde. La dueña del proyecto une los PR.
- El PR dice qué cambia, por qué y cómo se probó (comandos y resultado). Si es un arreglo, sigue los seis pasos de la regla 0.
- Antes de decir "terminado": lint, formato y tipos en verde; pruebas unitarias y de integración; revisión de calidad (SonarCloud); auditoría de seguridad del código; y, si el proyecto tiene servidor, revisión como atacante contra staging antes de producción.
- **Cómo se publica:** regla 7 de "Reglas de trabajo con Claude" (sitio sin datos: producción al unir; app con datos: staging al unir y producción a mano).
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
