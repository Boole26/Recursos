#!/usr/bin/env bash
# Pruebas de revisar-estructuras.sh: pasa con el repositorio actual y falla con cada error que debe detectar.
set -euo pipefail

aqui="$(cd "$(dirname "$0")" && pwd)"
raiz="$(cd "$aqui/../.." && pwd)"
revisar="$aqui/revisar-estructuras.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
fallidas=0

# Copia mínima de una estructura válida, sin node_modules.
base() {
  local destino="$tmp/$1"
  mkdir -p "$destino/Estructuras/Demo/apps/api"
  printf '# Demo\n' > "$destino/Estructuras/Demo/ESTRUCTURA.md"
  printf '# AGENTS\n\n## Regla 0: nada de parches\n' > "$destino/Estructuras/Demo/AGENTS.md"
  printf '{ "id": "00000000000000000000000000000002" }\n' > "$destino/Estructuras/Demo/apps/api/wrangler.jsonc"
  echo "$destino"
}

espera() {
  local resultado="$1" caso="$2" carpeta="$3"
  if bash "$revisar" "$carpeta" > /dev/null 2>&1; then obtenido=pasa; else obtenido=falla; fi
  if [[ "$obtenido" == "$resultado" ]]; then
    echo "ok   - $caso"
  else
    echo "MAL  - $caso (esperaba que $resultado, pero $obtenido)"
    fallidas=$((fallidas + 1))
  fi
}

espera pasa "el repositorio actual" "$raiz"
espera pasa "una estructura válida" "$(base valida)"

d="$(base sin-agents)"; rm "$d/Estructuras/Demo/AGENTS.md"
espera falla "falta AGENTS.md" "$d"

d="$(base sin-arbol)"; rm "$d/Estructuras/Demo/ESTRUCTURA.md"
espera falla "falta ESTRUCTURA.md" "$d"

d="$(base sin-regla)"; printf '# AGENTS\n' > "$d/Estructuras/Demo/AGENTS.md"
espera falla "AGENTS.md sin la regla 0" "$d"

d="$(base producto)"; printf "export const key = 'fino_live_abc';\n" > "$d/Estructuras/Demo/apps/api/x.ts"
espera falla "prefijo de llave de un producto en el código" "$d"

d="$(base producto-md)"; printf 'Se extrajo de Finosaurio.\n' > "$d/Estructuras/Demo/README.md"
espera pasa "nombre del producto en la documentación" "$d"

d="$(base id-real)"; printf '{ "id": "2ddc3dd4a37e467b8c3dad458b7c826b" }\n' > "$d/Estructuras/Demo/apps/api/wrangler.jsonc"
espera falla "id real de Cloudflare en wrangler" "$d"

espera falla "sin carpeta Estructuras" "$tmp/no-existe"

if ((fallidas > 0)); then
  echo "$fallidas prueba(s) fallaron." >&2
  exit 1
fi
echo "Todas las pruebas pasaron."
