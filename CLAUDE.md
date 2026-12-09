# Fábrica de webs de Mati

- Cada cliente vive en `clientes/<cliente>/` como sitio estático (HTML, CSS, JS e imágenes en `img/`).
- Antes de construir o cambiar algo grande, mandarle a Mati un plan corto y esperar su OK.
- Diseño: LEER el doc "Taste base" (https://claude.ai/artifact/4HaFCKbGShuutMwfray8dv) al arrancar cada web, no de memoria. Se parte de lo que queremos lograr para ese negocio y se consulta el Taste base para decidir.
- Web nueva: antes de construir, brief corto + 6 a 8 decisiones cerradas con recomendación (ver `plantillas/README.md`, paso 2). Construir sobre `plantillas/kit/`.
- Antes de mostrar cualquier preview: `python3 scripts/slop-check.py clientes/<cliente>` sin errores, y revisar desktop (1440 px) y mobile (iPhone).
- Reglas de Mati que no se negocian: nada de frases chicas arriba de los títulos, nada en cursiva, nunca beige ni crema, lo que vive junto aparece junto, animaciones smooth y pesadas (nada de golpe), premium aunque no lo pida, un CTA de un solo color.
- Contenido real con fuente. Si falta una foto o un dato, marcarlo como pendiente; no inventarlo.
- Publicar con `scripts/deploy.sh <cliente>` (preview) y `--prod` solo cuando Mati lo pida. Requiere `VERCEL_TOKEN`.
- Imágenes en WebP, con tamaño para mobile y desktop. Las previews llevan `noindex`.
- Escribir en español rioplatense, con voseo.
