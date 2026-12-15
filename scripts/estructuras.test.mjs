import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { revisar } from './estructuras.mjs';

/** Un Recursos mínimo con una estructura válida; `cambiar` la rompe a propósito. */
function repo(cambiar = () => {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'recursos-'));
  const demo = join(raiz, 'Estructuras', 'Demo');
  mkdirSync(join(demo, 'apps', 'api'), { recursive: true });
  writeFileSync(join(demo, 'ESTRUCTURA.md'), '# Demo\n');
  writeFileSync(join(demo, 'AGENTS.md'), '# AGENTS\n');
  writeFileSync(join(demo, 'apps', 'api', 'wrangler.jsonc'), '{ "id": "00000000000000000000000000000002" }\n');
  cambiar(demo);
  return raiz;
}

test('el repositorio actual está en orden', () => {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  assert.deepEqual(revisar(raiz), []);
});

test('una estructura válida pasa, y el nombre del producto en un .md también', () => {
  assert.deepEqual(revisar(repo()), []);
  assert.deepEqual(
    revisar(repo((d) => writeFileSync(join(d, 'README.md'), 'Se extrajo de Finosaurio.\n'))),
    [],
  );
});

test('falla si falta AGENTS.md o el árbol', () => {
  assert.match(revisar(repo((d) => rmSync(join(d, 'AGENTS.md'))))[0], /falta AGENTS\.md/);
  assert.match(revisar(repo((d) => rmSync(join(d, 'ESTRUCTURA.md'))))[0], /falta ESTRUCTURA\.md/);
});

test('falla con nombres o llaves de un producto en código o configuración', () => {
  const errores = revisar(
    repo((d) => writeFileSync(join(d, 'apps', 'api', 'x.ts'), "const k = 'fino_live_abc';\n")),
  );
  assert.equal(errores.length, 1);
  assert.match(errores[0], /dato de un producto real/);
});

test('falla con un id real de Cloudflare en wrangler', () => {
  const errores = revisar(
    repo((d) =>
      writeFileSync(join(d, 'apps', 'api', 'wrangler.jsonc'), '{ "id": "2ddc3dd4a37e467b8c3dad458b7c826b" }\n'),
    ),
  );
  assert.match(errores[0], /id real de Cloudflare/);
});

test('falla sin carpeta Estructuras', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'recursos-'));
  assert.match(revisar(raiz)[0], /no existe la carpeta Estructuras/);
});
