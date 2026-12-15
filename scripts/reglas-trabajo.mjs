// Mantiene el bloque "Reglas de trabajo con Claude" igual en el AGENTS.md de cada estructura.
// Fuente única: Estructuras/reglas-trabajo.md. Cada plantilla lleva una copia (se copian solas a
// proyectos nuevos), y este script impide que una copia se quede atrás.
//   node scripts/reglas-trabajo.mjs           → revisa; sale con error si falta o difiere alguna
//   node scripts/reglas-trabajo.mjs --escribir → pone la fuente en cada AGENTS.md
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const INICIO = '<!-- reglas-trabajo:inicio -->';
export const FIN = '<!-- reglas-trabajo:fin -->';

/** Devuelve el bloque (marcadores incluidos) o null si no está completo y una sola vez. */
export function extraerBloque(texto) {
  const i = texto.indexOf(INICIO);
  const f = texto.indexOf(FIN);
  if (i === -1 || f === -1 || f < i) return null;
  if (texto.indexOf(INICIO, i + 1) !== -1 || texto.indexOf(FIN, f + 1) !== -1) return null;
  return texto.slice(i, f + FIN.length);
}

/** Lista los AGENTS.md de las estructuras y si su bloque coincide con la fuente. */
export function revisar(raiz) {
  const estructuras = join(raiz, 'Estructuras');
  const fuente = extraerBloque(readFileSync(join(estructuras, 'reglas-trabajo.md'), 'utf8'));
  if (!fuente) throw new Error('Estructuras/reglas-trabajo.md no tiene el bloque completo.');
  return readdirSync(estructuras, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(estructuras, d.name, 'AGENTS.md'))
    .filter((ruta) => existsSync(ruta))
    .map((ruta) => {
      const bloque = extraerBloque(readFileSync(ruta, 'utf8'));
      return { ruta, fuente, ok: bloque === fuente, falta: bloque === null };
    });
}

function principal() {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  const resultados = revisar(raiz);
  if (resultados.length === 0) throw new Error('No se encontró ningún AGENTS.md en Estructuras/.');
  if (process.argv.includes('--escribir')) {
    for (const r of resultados.filter((x) => !x.ok)) {
      if (r.falta) throw new Error(`${r.ruta}: no tiene los marcadores; agrégalos a mano.`);
      const texto = readFileSync(r.ruta, 'utf8');
      writeFileSync(r.ruta, texto.replace(extraerBloque(texto), r.fuente));
      console.log(`actualizado: ${r.ruta}`);
    }
    return;
  }
  const malos = resultados.filter((r) => !r.ok);
  for (const r of resultados)
    console.log(`${r.ok ? 'ok   ' : r.falta ? 'FALTA' : 'DIFIERE'} ${r.ruta}`);
  if (malos.length > 0) {
    console.error('\nCorre: node scripts/reglas-trabajo.mjs --escribir (y revisa el cambio).');
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) principal();
