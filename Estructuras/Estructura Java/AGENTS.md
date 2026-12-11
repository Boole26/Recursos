# AGENTS.md — Proyecto Java y Spring Boot

Plantilla de reglas para un proyecto con la Estructura Java de `Boole26/Recursos`. Se copia a la raíz del proyecto y se completa con lo propio del producto (qué es, comandos, enlaces). Vale para cualquier persona o agente que trabaje en el repositorio; si el proyecto tiene `CLAUDE.md`, solo importa este archivo.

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

`./mvnw spring-boot:run` · `./mvnw verify` (compila, pruebas e integración) · `docker compose up --build`. Antes de entregar: `./mvnw verify` sin errores.

## Reglas

1. **Arquitectura hexagonal por módulo:** `domain` (modelo, puerto del repositorio, excepciones) no depende de Spring ni de JPA; `application` (casos de uso y DTO) depende solo de `domain`; `infrastructure` (web y persistencia) implementa los puertos. Un controller nunca toca un `JpaRepository`.
2. **Seguridad** en `config/SecurityConfig.java`: toda ruta privada por defecto; las públicas se listan una por una. CORS solo a orígenes propios (`CorsConfig.java`).
3. **Multi-negocio:** todo caso de uso recibe el negocio de la sesión y todo repositorio filtra por él. Pruebas de que un negocio no ve ni toca datos de otro.
4. **Validación** con Bean Validation en los `request/`; errores con un solo `@ControllerAdvice` que responde `{ code, message }`.
5. **Base de datos solo con migraciones** (`resources/db/migration`, Flyway); nunca se edita una aplicada. `@Transactional` en el caso de uso que guarda varias cosas juntas.
6. **Datos normalizados:** fechas en UTC, teléfonos en E.164, dinero en centavos (`long`) o `BigDecimal` con escala fija, nunca `double`.
7. **Configuración por perfil** (`application-<perfil>.yml`) con secretos desde variables de entorno.
8. **Pruebas** unitarias de dominio y casos de uso (`test/.../unit`) e integración contra una base real con Testcontainers (`test/.../integration`).
