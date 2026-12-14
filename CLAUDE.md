# Fábrica de webs de Mati

- Cada cliente vive en `clientes/<cliente>/` como sitio estático (HTML, CSS, JS e imágenes en `img/`).
- Antes de construir o cambiar algo grande, mandarle a Mati un plan corto y esperar su OK.
- Diseño: LEER el doc "Taste base" (https://claude.ai/artifact/4HaFCKbGShuutMwfray8dv) al arrancar cada web, no de memoria. Se parte de lo que queremos lograr para ese negocio y se consulta el Taste base para decidir.
- Web nueva: primero el relevamiento (`plantillas/relevamiento.md` → `ficha.json` → `scripts/armar-bloques.py`), así la V1 sale casi terminada (checklist "V1 completa" en `plantillas/README.md`: favicon, og, head, footer, cómo llegar, link limpio de Vercel). Después, brief corto + 6 a 8 decisiones cerradas con recomendación (ver `plantillas/README.md`, paso 2). Construir sobre `plantillas/kit/`.
- Antes de mostrar cualquier preview: `python3 scripts/slop-check.py clientes/<cliente>` sin errores, y revisar desktop (1440 px) y mobile (iPhone).
- Preferencias de Mati por default (buenas prácticas, no reglas fijas; se apartan si hay razón): nada de frases chicas arriba de los títulos, nada en cursiva, nunca beige ni crema, lo que vive junto aparece junto, animaciones smooth y pesadas (nada de golpe), premium aunque no lo pida, un CTA de un solo color.
- Celular (lo que ya se aprendió, viene resuelto en `plantillas/kit/`; no rehacerlo por cliente): la página nunca se corre de costado (`html{overflow-x:hidden;overflow-x:clip}`, carruseles con `overscroll-behavior-x:contain`); las fotos nunca aparecen de golpe (kit.js las precarga y las funde cuando están listas); nada de `filter:blur` en apariciones en celular (traba el iPhone); la cinta de fotos es `.k-cinta` (más rápida en celular y se arrastra con el dedo). En compu, scroll suave y pesado como Refit con Lenis (`lenis.min.js`, duration .8, solo mouse/trackpad). Si un cliente no usa el kit, copiar estos bloques de kit.css y kit.js.
- Contenido real con fuente. Si falta una foto o un dato, marcarlo como pendiente; no inventarlo.
- Publicar con `scripts/deploy.sh <cliente>` (preview) y `--prod` solo cuando Mati lo pida. Requiere `VERCEL_TOKEN`.
- Imágenes en WebP, con tamaño para mobile y desktop. Las previews llevan `noindex`.
- Escribir en español rioplatense, con voseo.
