#!/usr/bin/env bash
# Publica una carpeta de clientes/ en Vercel.
# Uso: scripts/deploy.sh <cliente> [--prod]
#   scripts/deploy.sh dot-baires          -> link de preview
#   scripts/deploy.sh dot-baires --prod   -> link de producción del proyecto
# Necesita la variable VERCEL_TOKEN en el entorno.
set -euo pipefail
cliente="${1:?Falta el nombre de la carpeta del cliente}"
dir="$(cd "$(dirname "$0")/.." && pwd)/clientes/$cliente"
[ -d "$dir" ] || { echo "No existe $dir"; exit 1; }
: "${VERCEL_TOKEN:?Falta VERCEL_TOKEN en el entorno}"
prod=""; [ "${2:-}" = "--prod" ] && prod="--prod"
npx --yes vercel@latest link --yes --project "$cliente" --cwd "$dir" --token "$VERCEL_TOKEN" >/dev/null
npx --yes vercel@latest deploy $prod --yes --cwd "$dir" --token "$VERCEL_TOKEN"
