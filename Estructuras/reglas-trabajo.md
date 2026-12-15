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
