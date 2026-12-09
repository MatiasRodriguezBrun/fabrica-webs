#!/usr/bin/env bash
# Publica una carpeta de clientes/ en Vercel.
# Uso: scripts/deploy.sh <cliente> [--prod]
#   scripts/deploy.sh dot-baires          -> link de preview
#   scripts/deploy.sh dot-baires --prod   -> link de producción del proyecto
#   scripts/deploy.sh dot-baires --privado -> deja la protección de Vercel (la demo pide login)
# Por default (OK de Mati 09/12/2026) apaga la protección de Vercel del proyecto: la demo se abre
# sin login. Las previews llevan noindex.
# Cada preview queda también en un link limpio: <cliente>-demo-web.vercel.app,
# o el "alias" de clientes/<cliente>/ficha.json. Siempre el mismo link para mandarle al cliente.
# Necesita la variable VERCEL_TOKEN en el entorno.
set -euo pipefail
cliente="${1:?Falta el nombre de la carpeta del cliente}"
dir="$(cd "$(dirname "$0")/.." && pwd)/clientes/$cliente"
[ -d "$dir" ] || { echo "No existe $dir"; exit 1; }
: "${VERCEL_TOKEN:?Falta VERCEL_TOKEN en el entorno}"
prod=""; publico=1
for a in "${@:2}"; do [ "$a" = "--prod" ] && prod="--prod"; [ "$a" = "--privado" ] && publico=""; done
npx --yes vercel@latest link --yes --project "$cliente" --cwd "$dir" --token "$VERCEL_TOKEN" >/dev/null
out="$(npx --yes vercel@latest deploy $prod --yes --cwd "$dir" --token "$VERCEL_TOKEN")"
# Las versiones nuevas del CLI devuelven JSON: nos quedamos con la URL del deploy.
url="$(printf '%s\n' "$out" | grep -oE 'https://[a-z0-9-]+\.vercel\.app' | head -1)"
echo "$url"
alias="$cliente-demo-web"
if [ -f "$dir/ficha.json" ]; then
  a="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("alias",""))' "$dir/ficha.json")"
  [ -n "$a" ] && alias="$a"
fi
if [ -z "$prod" ]; then
  npx --yes vercel@latest alias set "$url" "$alias.vercel.app" --cwd "$dir" --token "$VERCEL_TOKEN" >/dev/null && echo "Demo: https://$alias.vercel.app"
fi
if [ -n "$publico" ]; then
  team="$(cd "$dir" && python3 -c 'import json; print(json.load(open(".vercel/project.json"))["orgId"])')"
  pid="$(cd "$dir" && python3 -c 'import json; print(json.load(open(".vercel/project.json"))["projectId"])')"
  curl -sf -X PATCH "https://api.vercel.com/v9/projects/$pid?teamId=$team" -H "Authorization: Bearer $VERCEL_TOKEN" \
    -H "Content-Type: application/json" -d '{"ssoProtection":null}' >/dev/null && echo "Protección de Vercel apagada: la demo abre sin login."
fi
