# Fábrica de webs de Mati

- Cada cliente vive en `clientes/<cliente>/` como sitio estático (HTML, CSS, JS e imágenes en `img/`).
- Antes de construir o cambiar algo grande, mandarle a Mati un plan corto y esperar su OK.
- Diseño: seguir el doc "Taste base" (https://claude.ai/artifact/4HaFCKbGShuutMwfray8dv). Fondo claro, foto real, un acento de la marca, nada de patrones de slop.
- Contenido real con fuente. Si falta una foto o un dato, marcarlo como pendiente; no inventarlo.
- Publicar con `scripts/deploy.sh <cliente>` (preview) y `--prod` solo cuando Mati lo pida. Requiere `VERCEL_TOKEN`.
- Imágenes en WebP, con tamaño para mobile y desktop. Las previews llevan `noindex`.
- Escribir en español rioplatense, con voseo.
