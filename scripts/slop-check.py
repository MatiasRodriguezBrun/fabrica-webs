#!/usr/bin/env python3
"""Chequeo de patrones de slop antes de mostrar una web.

Uso: python3 scripts/slop-check.py clientes/<cliente> [--strict]

Revisa HTML, CSS y JS de la carpeta (sin img/ ni en/ pt/ generados) contra la
lista negra del Taste base y las reglas que salieron de DOT y Estilo.
- ERROR: patrón que nunca va por default. Si va a propósito, marcar la línea
  con el comentario  slop-ok: <motivo>  y el chequeo lo deja pasar.
- AVISO: puede estar bien, pero alguien tiene que poder decir por qué.
Sale con código 1 si hay errores (con --strict, también si hay avisos).
"""
import colorsys, pathlib, re, sys

SKIP_DIRS = {"img", "en", "pt", "node_modules", ".vercel", ".git"}
EXTS = {".html", ".css", ".js"}

RULES = [
    # (nivel, id, regex, explicación) — regex sobre cada línea
    ("ERROR", "eyebrow", r'class="[^"]*\b(eyebrow|eyb|kicker|overline|pretitle|tagline-top)\b',
     "Frase chica arriba del título (eyebrow). Mati: es AI slop."),
    ("ERROR", "cursiva-titulo", r"<h[1-3][^>]*>(?:(?!</h[1-3]>).)*<(em|i)\b",
     "Palabra en cursiva dentro de un título. Regla: nada en cursiva."),
    ("ERROR", "cursiva-css", r"font-style\s*:\s*italic",
     "font-style: italic. Regla de Mati: nada en cursiva."),
    ("ERROR", "texto-degradado", r"background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text",
     "Texto con degradado."),
    ("ERROR", "punto-que-late", r"@keyframes\s+[\w-]*(pulse|ping|blink|titila|late)|class=\"[^\"]*\blive\b",
     "Punto que late / pill 'en vivo'."),
    ("ERROR", "contador", r"data-count\b|countUp|odometer",
     "Contadores que cuentan solos."),
    ("ERROR", "numeracion", r">\s*(N[º°o]\.?\s*)?0[1-9]\s*(/\s*0?\d+)?\s*<",
     "Numeración 01, 02, Nº 01 como decoración. Solo si cada paso promete algo concreto."),
    ("ERROR", "copy-generico", r"(?i)\b(empez[aá] ahora|saber m[aá]s|desbloque[aá]|llev[aá] tu \w+ al siguiente nivel|soluciones integrales|de punta a punta|potenci[aá] tu|lorem ipsum)\b",
     "Copy genérico que le sirve a cualquier marca."),
    ("ERROR", "fuente-default", r"family=(Inter|Poppins|Space\+Grotesk)\b|font-family\s*:\s*['\"]?(Inter|Poppins|Space Grotesk)\b",
     "Inter, Poppins o Space Grotesk sin tocar."),
    ("ERROR", "emoji-titulo", r"<h[1-6][^>]*>[^<]*[\U0001F300-\U0001FAFF☀-➿]",
     "Emoji en un título."),
    ("AVISO", "vidrio", r"backdrop-filter\s*:\s*blur",
     "Glassmorphism / desenfoque de fondo. Ok en un header o un velo; no en cards."),
    ("AVISO", "sombra-grande", r"box-shadow\s*:[^;]*\b([4-9]\d|\d{3,})px",
     "Sombra enorme. El taste pide sombras casi invisibles."),
    ("AVISO", "card-se-levanta", r":hover[^{]*\{[^}]*translateY\(-\s*([4-9]|\d{2,})px",
     "Card que se levanta al hover."),
    ("AVISO", "rebote", r"cubic-bezier\([^)]*,\s*1\.[3-9]",
     "Curva con rebote. Solo en microinteracciones chicas."),
    ("AVISO", "marquee", r"animation\s*:[^;]*\binfinite\b[^;]*\blinear\b|marquee",
     "Loop infinito (cinta/marquee). Solo con logos o fotos reales y lento (60 s o más)."),
    ("AVISO", "dos-ctas-hero", None, "Hero con más de un botón."),
]

WARM_LIGHT = "Fondo beige/crema (color cálido y claro). Regla: grises fríos, nunca beige."

def warm_light_hex(line):
    for m in re.finditer(r"#([0-9a-fA-F]{6})\b", line):
        h = m.group(1)
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        hh, l, s = colorsys.rgb_to_hls(r, g, b)
        if l > 0.84 and s > 0.18 and 0.04 < hh < 0.16 and r > b + 0.03:
            return "#" + h
    return None

def title_case(text):
    words = [w for w in re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ]+", text) if len(w) > 3]
    return len(words) >= 3 and all(w[0].isupper() for w in words) and not text.isupper()

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(2)
    root = pathlib.Path(sys.argv[1]); strict = "--strict" in sys.argv
    files = [p for p in root.rglob("*") if p.suffix in EXTS and not (set(p.relative_to(root).parts[:-1]) & SKIP_DIRS)
             and not p.name.endswith(".min.js") and not (p.name == "index.html" and (root / "src.html").exists())]
    hits = []; all_text = ""
    for f in sorted(files):
        text = f.read_text(errors="ignore"); all_text += text
        for n, line in enumerate(text.splitlines(), 1):
            if "slop-ok" in line:
                continue
            for lvl, rid, rx, msg in RULES:
                if rx and re.search(rx, line):
                    hits.append((lvl, rid, f, n, msg))
            c = warm_light_hex(line) if f.suffix in (".css", ".html") else None
            if c and re.search(r"(background|--bg|--paper|--card|--light|--cream)", line):
                hits.append(("ERROR", "beige", f, n, f"{WARM_LIGHT} ({c})"))
            for m in re.finditer(r"<h[1-3][^>]*>([^<]{12,})</h[1-3]>", line):
                if title_case(m.group(1)):
                    hits.append(("AVISO", "title-case", f, n, f"Título En Mayúscula Cada Palabra: «{m.group(1).strip()[:50]}»"))
            for m in re.finditer(r"<img(?![^>]*\balt=)[^>]*>", line):
                hits.append(("ERROR", "sin-alt", f, n, "Imagen sin alt."))
        if f.suffix == ".html":
            hero = re.search(r'<(section|header)[^>]*class="[^"]*hero[^"]*"[^>]*>(.*?)</\1>', text, re.S)
            if hero and len(re.findall(r'class="[^"]*\bbtn\b', hero.group(2))) > 1:
                n = text[:hero.start()].count("\n") + 1
                hits.append(("AVISO", "dos-ctas-hero", f, n, "Hero con más de un botón: con uno alcanza."))
            if 'name="robots"' not in text and "noindex" not in text:
                hits.append(("AVISO", "noindex", f, 1, "Sin noindex: ok solo en producción."))
    if re.search(r"@keyframes|transition\s*:", all_text) and "prefers-reduced-motion" not in all_text:
        hits.append(("ERROR", "reduced-motion", root, 0, "Hay animaciones pero ninguna regla prefers-reduced-motion."))
    errs = [h for h in hits if h[0] == "ERROR"]; warns = [h for h in hits if h[0] == "AVISO"]
    for lvl, rid, f, n, msg in errs + warns:
        print(f"{lvl:5} {rid:15} {f}:{n}  {msg}")
    print(f"\n{len(errs)} errores, {len(warns)} avisos en {len(files)} archivos.")
    if not hits:
        print("Sin patrones de slop. Igual: mirarla en el celular.")
    sys.exit(1 if errs or (strict and warns) else 0)

if __name__ == "__main__":
    main()
