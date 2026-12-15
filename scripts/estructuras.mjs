// Revisa que cada estructura de Estructuras/ esté completa y no traiga datos de un producto real.
//   node scripts/estructuras.mjs   → revisa; sale con error si algo falla
// Las reglas de trabajo dentro de cada AGENTS.md las revisa scripts/reglas-trabajo.mjs.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Nombres y prefijos de llaves de productos reales. Los .md sí pueden contar de dónde salió algo. */
export const PRODUCTOS = /finosaurio|fino_live|@fino\/|fino-app|koati|novapos/i;
/** Ids de Cloudflare de ejemplo en wrangler: 000…0NN. Cualquier otro es un id real. */
export const ID_EJEMPLO = /^0{30}\d{2}$/;
const NO_REVISAR = new Set(['node_modules', 'dist', 'coverage', '.wrangler']);

function* archivos(carpeta) {
  for (const d of readdirSync(carpeta, { withFileTypes: true })) {
    if (NO_REVISAR.has(d.name)) continue;
    const ruta = join(carpeta, d.name);
    if (d.isDirectory()) yield* archivos(ruta);
    else if (d.isFile()) yield ruta;
  }
}

/** Devuelve la lista de errores (vacía si todo está en orden). */
export function revisar(raiz) {
  const estructuras = join(raiz, 'Estructuras');
  if (!existsSync(estructuras)) return [`no existe la carpeta Estructuras en ${raiz}`];
  const errores = [];
  const carpetas = readdirSync(estructuras, { withFileTypes: true }).filter((d) => d.isDirectory());
  if (carpetas.length === 0) errores.push('Estructuras/ no tiene ninguna estructura');

  for (const d of carpetas) {
    const carpeta = join(estructuras, d.name);
    // 1. Cada estructura trae su árbol (o README si es una plantilla completa) y sus reglas.
    if (!existsSync(join(carpeta, 'ESTRUCTURA.md')) && !existsSync(join(carpeta, 'README.md')))
      errores.push(`${d.name}: falta ESTRUCTURA.md (o README.md en una plantilla completa)`);
    if (!existsSync(join(carpeta, 'AGENTS.md'))) errores.push(`${d.name}: falta AGENTS.md`);

    for (const ruta of archivos(carpeta)) {
      const nombre = relative(raiz, ruta);
      const base = ruta.split(/[\\/]/).at(-1);
      if (extname(ruta) === '.md' || base === 'pnpm-lock.yaml') continue;
      const texto = readFileSync(ruta, 'utf8');
      // 2. Ningún código o configuración trae nombres o llaves de un producto real.
      const producto = texto.match(PRODUCTOS);
      if (producto) errores.push(`${nombre}: dato de un producto real ("${producto[0]}")`);
      // 3. Los ids de Cloudflare en wrangler son de ejemplo.
      if (/^wrangler.*\.jsonc?$/.test(base)) {
        for (const id of texto.match(/\b[0-9a-fA-F]{32}\b/g) ?? [])
          if (!ID_EJEMPLO.test(id)) errores.push(`${nombre}: id real de Cloudflare (${id})`);
      }
    }
  }
  return errores;
}

function principal() {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  const errores = revisar(raiz);
  for (const e of errores) console.error(`ERROR: ${e}`);
  if (errores.length > 0) process.exit(1);
  console.log('Estructuras en orden.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) principal();
