#!/usr/bin/env python3
"""Arma index.html desde src.html pegando los bloques de bloques/ (scripts/armar-bloques.py)."""
import pathlib, re
d = pathlib.Path(__file__).parent
s = (d / 'src.html').read_text()
s = re.sub(r'<!--BLOQUE:(\w+)-->', lambda m: (d / 'bloques' / f'{m.group(1)}.html').read_text().strip(), s)
(d / 'index.html').write_text(s)
print('index.html listo')
