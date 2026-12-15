#!/usr/bin/env bash
# Revisa que cada estructura de Recursos esté completa y no traiga datos de un producto real.
# Uso: revisar-estructuras.sh [carpeta-raíz]   (por defecto, la raíz del repositorio)
set -euo pipefail

raiz="${1:-$(cd "$(dirname "$0")/../.." && pwd)}"
estructuras="$raiz/Estructuras"
errores=0

falla() {
  echo "ERROR: $*" >&2
  errores=$((errores + 1))
}

if [[ ! -d "$estructuras" ]]; then
  echo "ERROR: no existe la carpeta Estructuras en $raiz" >&2
  exit 1
fi

# 1. Cada estructura trae su árbol y sus reglas, y las reglas empiezan por la regla 0.
for carpeta in "$estructuras"/*/; do
  nombre="$(basename "$carpeta")"
  [[ -f "$carpeta/ESTRUCTURA.md" || -f "$carpeta/README.md" ]] \
    || falla "$nombre: falta ESTRUCTURA.md (o README.md en una plantilla completa)"
  if [[ ! -f "$carpeta/AGENTS.md" ]]; then
    falla "$nombre: falta AGENTS.md"
  elif ! grep -qi "nada de parches" "$carpeta/AGENTS.md"; then
    falla "$nombre: su AGENTS.md no trae la regla 0 (nada de parches)"
  fi
done

# 2. Ningún archivo de código o configuración trae nombres ni prefijos de llaves de un producto real.
#    Los .md pueden contar de dónde salió la plantilla; el código no.
productos='finosaurio|fino_live|@fino/|fino-app|koati|novapos'
coincidencias="$(grep -rniE "$productos" "$estructuras" \
  --exclude='*.md' --exclude='pnpm-lock.yaml' --exclude-dir=node_modules || true)"
if [[ -n "$coincidencias" ]]; then
  falla "datos de un producto real en código o configuración:"
  echo "$coincidencias" >&2
fi

# 3. Los ids de Cloudflare (32 hexadecimales) en wrangler son de ejemplo: 0000…00NN.
while IFS= read -r archivo; do
  while IFS= read -r id; do
    [[ "$id" =~ ^0{30}[0-9]{2}$ ]] || falla "$archivo: id real de Cloudflare ($id); usa 000…0NN"
  done < <(grep -oE '\b[0-9a-fA-F]{32}\b' "$archivo" || true)
done < <(find "$estructuras" -name 'wrangler*.json*' -not -path '*/node_modules/*')

if ((errores > 0)); then
  echo "$errores error(es) en las estructuras." >&2
  exit 1
fi
echo "Estructuras en orden."
