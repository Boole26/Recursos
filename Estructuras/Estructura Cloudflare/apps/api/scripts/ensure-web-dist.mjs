// Wrangler exige que exista la carpeta de archivos estáticos (apps/web/dist).
// En desarrollo la web la sirve Vite; aquí solo creamos la carpeta si falta.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '../../web/dist');
if (!existsSync(dist)) {
  mkdirSync(dist, { recursive: true });
  writeFileSync(join(dist, 'index.html'), '<!doctype html><title>Mi Producto</title>\n');
}
