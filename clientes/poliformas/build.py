#!/usr/bin/env python3
"""Arma index.html desde src.html pegando los bloques de bloques/ (scripts/armar-bloques.py)."""
import pathlib, re
d = pathlib.Path(__file__).parent
s = (d / 'src.html').read_text()
s = re.sub(r'<!--BLOQUE:(\w+)-->', lambda m: (d / 'bloques' / f'{m.group(1)}.html').read_text().strip(), s)
# Horario en texto simple ("de 9 a 18 hs"), sin números gigantes (Mati, 09/12).
s = re.sub(r'<dd class="k-hn">0?(\d+)–0?(\d+)<small>hs</small></dd>', r'<dd class="k-hn">de \1 a \2 hs</dd>', s)
# Sin "Abierto ahora": con los horarios alcanza (cliente, 17/12).
s = re.sub(r'<p><span class="k-now"[^>]*></span></p>', '', s)
# Favicon nuevo: que el navegador no muestre el viejo guardado
s = re.sub(r'(href="/(?:favicon[^"]*|apple-touch-icon\.png))"', r'\1?v=3"', s)
(d / 'index.html').write_text(s)
print('index.html listo')
