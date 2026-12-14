#!/usr/bin/env bash
# Crea un cliente nuevo copiando una web base de la fábrica.
# Uso: scripts/nuevo-cliente.sh <cliente> [base]
#   scripts/nuevo-cliente.sh dental-sonrisa                 -> copia clientes/estilo-amoblamientos
#   scripts/nuevo-cliente.sh dental-sonrisa dot-baires      -> copia otra base
# Las fotos de la base quedan en img/ como relleno: reemplazarlas todas antes de mostrar.
set -euo pipefail
cliente="${1:?Falta el nombre de la carpeta del cliente (minúsculas y guiones)}"
base="${2:-estilo-amoblamientos}"
root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/clientes/$base"; dst="$root/clientes/$cliente"
[ -d "$src" ] || { echo "No existe la base $src"; exit 1; }
[ -e "$dst" ] && { echo "Ya existe $dst"; exit 1; }
cp -R "$src" "$dst"
rm -rf "$dst/.vercel"
cp "$root/plantillas/kit/kit.css" "$root/plantillas/kit/kit.js" "$root/plantillas/kit/lenis.min.js" "$dst/"
cp "$root/plantillas/ficha.ejemplo.json" "$dst/ficha.json"
cp "$root/plantillas/seo/llms.txt" "$root/plantillas/seo/robots.txt" "$root/plantillas/seo/sitemap.xml" "$dst/"
echo "Listo: $dst"
echo "Siguiente: completar ficha.json (plantillas/relevamiento.md), python3 scripts/armar-bloques.py clientes/$cliente/ficha.json, brief con decisiones (plantillas/README.md, paso 2), V1 con el kit y python3 scripts/slop-check.py clientes/$cliente."
