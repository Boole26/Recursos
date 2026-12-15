import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { extraerBloque, revisar, INICIO, FIN } from './reglas-trabajo.mjs';

const bloque = `${INICIO}\n## Reglas\n1. Uno\n${FIN}`;

function repo(agentes) {
  const raiz = mkdtempSync(join(tmpdir(), 'recursos-'));
  mkdirSync(join(raiz, 'Estructuras'));
  writeFileSync(join(raiz, 'Estructuras', 'reglas-trabajo.md'), `${bloque}\n`);
  for (const [nombre, texto] of Object.entries(agentes)) {
    mkdirSync(join(raiz, 'Estructuras', nombre));
    writeFileSync(join(raiz, 'Estructuras', nombre, 'AGENTS.md'), texto);
  }
  return raiz;
}

test('extraerBloque: completo, faltante, invertido o repetido', () => {
  assert.equal(extraerBloque(`antes\n${bloque}\ndespués`), bloque);
  assert.equal(extraerBloque('sin marcadores'), null);
  assert.equal(extraerBloque(`${FIN}\n${INICIO}`), null);
  assert.equal(extraerBloque(`${bloque}\n${bloque}`), null);
});

test('revisar: marca bien la copia igual, la distinta y la que falta', () => {
  const raiz = repo({
    Igual: `# A\n${bloque}\n## Comandos`,
    Distinta: `# B\n${bloque.replace('Uno', 'Otro')}\n`,
    SinBloque: '# C\n',
  });
  const porNombre = Object.fromEntries(revisar(raiz).map((r) => [r.ruta.split(/[\\/]/).at(-2), r]));
  assert.equal(porNombre.Igual.ok, true);
  assert.equal(porNombre.Distinta.ok, false);
  assert.equal(porNombre.Distinta.falta, false);
  assert.equal(porNombre.SinBloque.ok, false);
  assert.equal(porNombre.SinBloque.falta, true);
});
