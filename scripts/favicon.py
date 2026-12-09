#!/usr/bin/env python3
"""Favicon, ícono de Apple e imagen para compartir, desde el logo y una foto.

Uso: python3 scripts/favicon.py clientes/<cliente> <logo> [foto-og] [--fondo #RRGGBB]
  <logo>     la marca o símbolo (PNG/WebP con transparencia, ideal el isotipo sin texto)
  [foto-og]  foto para cuando se comparte el link (WhatsApp, redes). Si falta, usa el logo sobre el fondo.
Escribe en la carpeta del cliente: favicon.ico, favicon-32.png, favicon.png (64), apple-touch-icon.png (180)
e img/og.jpg (1200x630). Los <link> ya están en bloques/head.html (scripts/armar-bloques.py).
"""
import pathlib, sys
from PIL import Image

def square(img, pad=0.08, bg=None):
    img = img.convert("RGBA")
    bbox = img.getbbox() or (0, 0, *img.size)
    img = img.crop(bbox)
    side = int(max(img.size) * (1 + pad * 2))
    canvas = Image.new("RGBA", (side, side), bg or (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2), img)
    return canvas

def hex2rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        print(__doc__); sys.exit(2)
    fondo = None
    if "--fondo" in sys.argv:
        fondo = hex2rgb(sys.argv[sys.argv.index("--fondo") + 1]); args = [a for a in args if a != sys.argv[sys.argv.index("--fondo") + 1]]
    out = pathlib.Path(args[0]); logo = Image.open(args[1])
    ico = square(logo)
    for size, name in ((32, "favicon-32.png"), (64, "favicon.png")):
        ico.resize((size, size), Image.LANCZOS).save(out / name)
    ico.save(out / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    apple = square(logo, pad=0.18, bg=fondo or (255, 255, 255, 255))  # iOS no respeta transparencia
    apple.convert("RGB").resize((180, 180), Image.LANCZOS).save(out / "apple-touch-icon.png")
    (out / "img").mkdir(exist_ok=True)
    W, H = 1200, 630
    if len(args) > 2:
        ph = Image.open(args[2]).convert("RGB"); r = max(W / ph.width, H / ph.height)
        ph = ph.resize((round(ph.width * r), round(ph.height * r)), Image.LANCZOS)
        l, t = (ph.width - W) // 2, (ph.height - H) // 2
        og = ph.crop((l, t, l + W, t + H))
    else:
        og = Image.new("RGB", (W, H), (fondo or (246, 247, 248, 255))[:3])
        mark = square(logo, pad=0); mark.thumbnail((420, 420), Image.LANCZOS)
        og.paste(mark, ((W - mark.width) // 2, (H - mark.height) // 2), mark)
    og.save(out / "img/og.jpg", quality=86)
    print("Listo:", ", ".join(["favicon.ico", "favicon-32.png", "favicon.png", "apple-touch-icon.png", "img/og.jpg"]), "en", out)

if __name__ == "__main__":
    main()
