# Recursos

Estructuras base de Boole para empezar proyectos. Cada carpeta de `Estructuras/` trae:

- `ESTRUCTURA.md`: el árbol de carpetas del proyecto.
- `AGENTS.md`: las reglas para trabajar en él, empezando por la **regla 0: nada de parches** (todo arreglo va a la raíz, con una prueba que falla sin él). Se copia a la raíz de cada proyecto nuevo. Incluye el bloque **"Reglas de trabajo con Claude"** (reglas 1 a 11, acordadas el 15 dic 2026), para que todo proyecto nuevo nazca con ellas.

El bloque tiene una sola fuente: `Estructuras/reglas-trabajo.md`. Para cambiarlo se edita esa fuente y se corre `node scripts/reglas-trabajo.mjs --escribir`, que lo copia a cada `AGENTS.md`. La revisión **Reglas** del CI (`node scripts/reglas-trabajo.mjs`) falla si alguna plantilla no lo tiene o quedó distinta.

| Estructura | Para qué |
| --- | --- |
| `Estructura Cloudflare` | Proyectos medianos y grandes: cuentas, datos de clientes, varios negocios, pagos, integraciones (plantilla completa, lista para copiar) |
| `Estructura React` | Sitios y herramientas pequeñas sin cuentas ni datos de clientes |
| `Estructura Node` | APIs con Express (módulos routes → controller → service → repository) |
| `Estructura Angular` | Aplicaciones web con Angular |
| `Estructura Java` | APIs con Java y Spring Boot (arquitectura hexagonal) |
| `SQL SERVER` | Bases de datos SQL Server con migraciones |

## Cómo se cambia

Todo cambio entra por PR a `main`, y lo une Anahí cuando el CI está en verde (`.github/workflows/ci.yml`):

- **Estructuras:** cada estructura trae `ESTRUCTURA.md` (o `README.md` si es una plantilla completa) y `AGENTS.md` con la regla 0, y ningún archivo de código o configuración trae nombres, llaves ni ids de Cloudflare de un producto real. Lo revisa `.github/scripts/revisar-estructuras.sh`, que tiene sus propias pruebas.
- **Estructura Cloudflare:** la plantilla se prueba como un producto nuevo: genera la migración inicial y corre `pnpm check` (lint, tipos, pruebas con PostgreSQL real y build).
