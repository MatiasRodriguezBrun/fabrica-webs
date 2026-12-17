#!/usr/bin/env python3
"""Arma los bloques que toda web lleva, a partir de la ficha del negocio.

Uso: python3 scripts/armar-bloques.py clientes/<cliente>/ficha.json

Escribe en clientes/<cliente>/bloques/:
  footer.html   navegación, contacto clickeable, redes, "Preguntale a una IA", legal
  visita.html   "Cómo llegar": mapa + dirección + horarios con estado en vivo (solo si hay dirección y es local a la calle)
  schema.json   LocalBusiness (o el tipo de la ficha) con los mismos datos que se ven
  llms.txt      resumen para buscadores con IA
  head.html     title, description, canonical, favicon, og:image y schema, listo para pegar en <head>
Regla: si el dato existe, va y es clickeable. Si no existe, el bloque o la línea no se arma.
Usa las clases de plantillas/kit/kit.css (k-foot, k-visit, k-map, k-now, k-contact, k-ask).
"""
import html, json, pathlib, sys, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
ICONS = json.loads((ROOT / "plantillas/bloques/iconos.json").read_text())
ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>'
E = lambda s: html.escape(str(s), quote=True)
Q = lambda s: urllib.parse.quote(str(s), safe="")

def svg(name):
    return f'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">{ICONS[name]}</svg>'

def hhmm(h):
    return "00" if int(h) % 24 == 0 else f"{int(h):02d}" if h < 10 else str(int(h))

def h_txt(x):
    """9 -> '9', 12.5 -> '12.30'"""
    x = float(x); m = round((x % 1) * 60)
    return f"{int(x)}" if not m else f"{int(x)}.{m:02d}"

def h_iso(x):
    x = float(x); return f"{int(x) % 24:02d}:{round((x % 1) * 60):02d}"

def rango_txt(h):
    """'de 9 a 18 hs' o, con corte al mediodía, 'de 9 a 12.30 hs y de 13.30 a 18 hs'"""
    c = h.get("corte")
    if c:
        return f"de {h_txt(h['abre'])} a {h_txt(c[0])} hs y de {h_txt(c[1])} a {h_txt(h['cierra'])} hs"
    return f"de {h_txt(h['abre'])} a {h_txt(h['cierra'])} hs"

DIAS_NUM = {"Lunes a viernes": "1-5", "Lunes a sábado": "1-6", "Todos los días": "0-6"}

def fmt_wa(n):
    d = "".join(c for c in n if c.isdigit())
    if d.startswith("549") and len(d) == 13:  # celular AR: 54 9 11 xxxx-xxxx
        area = d[3:5] if d[3:5] == "11" else d[3:6]
        rest = d[3 + len(area):]
        return f"{area} {rest[:-4]}-{rest[-4:]}"
    return n

def maps_link(f):
    return "https://www.google.com/maps/search/?api=1&query=" + Q(f["direccion"].get("maps_query") or f["nombre"] + ", " + f["direccion"]["calle"])

def contacto_lines(f):
    c, d, out = f.get("contacto") or {}, f.get("direccion") or {}, []
    if d.get("calle"):
        txt = ", ".join(x for x in (d.get("calle"), d.get("barrio"), d.get("ciudad")) if x)
        out.append(f'<a href="{E(maps_link(f))}" target="_blank" rel="noopener">{E(txt)}</a>')
    if c.get("whatsapp"):
        msg = "?text=" + Q(c["whatsapp_mensaje"]) if c.get("whatsapp_mensaje") else ""
        out.append(f'<a href="https://wa.me/{E(c["whatsapp"])}{msg}" target="_blank" rel="noopener">WhatsApp {E(fmt_wa(c["whatsapp"]))}</a>')
    if c.get("telefono"):
        tel = "".join(ch for ch in c["telefono"] if ch.isdigit() or ch == "+")
        out.append(f'<a href="tel:{tel}">{E(c["telefono"])}</a>')
    if c.get("email"):
        out.append(f'<a href="mailto:{E(c["email"])}">{E(c["email"])}</a>')
    return out

def footer(f):
    # Orden (Mati, 09/12): Explorá, Contacto, Horarios, Seguinos (redes al final).
    cols = []
    links = (f.get("nav") or []) + (f.get("links_extra") or [])
    if links:
        lis = "".join(f'<li><a href="{E(l["href"])}">{E(l["label"])}</a></li>' for l in links)
        cols.append(f'<div><h3>Explorá</h3><ul>{lis}</ul></div>')
    lines = contacto_lines(f)
    if lines:
        cols.append(f'<div><h3>Contacto</h3><p class="k-contact">{"<br>".join(lines)}</p></div>')
    if f.get("horarios"):
        h = f["horarios"][0]
        cols.append(f'<div><h3>Horarios</h3><p>{E(h["dias"])} {rango_txt(h)}</p></div>')
    redes = {k: v for k, v in (f.get("redes") or {}).items() if v}
    if redes:
        names = {"instagram": "Instagram", "tiktok": "TikTok", "facebook": "Facebook", "linkedin": "LinkedIn", "youtube": "YouTube"}
        lis = "".join(f'<li><a class="k-soc" href="{E(u)}" target="_blank" rel="noopener">{svg(k) if k in ICONS else ""}{names.get(k, k.title())}</a></li>' for k, u in redes.items())
        cols.append(f'<div><h3>Seguinos</h3><ul>{lis}</ul></div>')
    logo = f'<div class="k-foot-logo"><img src="{E(f["logo_claro"])}" alt="{E(f["nombre"])}" loading="lazy"></div>' if f.get("logo_claro") else f'<div class="k-foot-logo k-foot-name">{E(f.get("nombre_corto") or f["nombre"])}</div>'
    ask = ""
    if f.get("pregunta_ia"):
        q = Q(f["pregunta_ia"])
        ias = [("ChatGPT", "chatgpt", f"https://chatgpt.com/?q={q}"), ("Claude", "claude", f"https://claude.ai/new?q={q}"),
               ("Gemini", "gemini", f"https://www.google.com/search?udm=50&q={q}")]   # solo las conocidas (cliente Poliformas, 09/12)
        a = "".join(f'<a href="{E(u)}" target="_blank" rel="noopener" aria-label="Preguntarle a {n}" title="{n}">{svg(k)}</a>' for n, k, u in ias)
        ask = f'<div class="k-ask"><span>Preguntale a una IA sobre {E(f.get("nombre_con_articulo") or f.get("nombre_corto") or f["nombre"])}</span><div class="k-ask-ic">{a}</div></div>'
    rs = f.get("razon_social") or ""
    # Si la razón social ya incluye el nombre (Poliformas Sudamericanas SRL), no repetirlo.
    legal = f"© 2026 {rs}" if rs.startswith(f["nombre"]) else " · ".join(x for x in (f"© 2026 {f['nombre']}", rs) if x)
    return f'''<footer class="k-foot">
  <div class="k-wrap">
    <div class="k-foot-grid" data-k>
      {chr(10).join("      " + c if i else c for i, c in enumerate(cols))}
    </div>
    {logo}
    {ask}
    <div class="k-legal"><span>{E(legal)}</span></div>
  </div>
</footer>
'''

def visita(f):
    d = f.get("direccion") or {}
    if not d.get("calle") or not f.get("local_a_la_calle"):
        return None
    mq = Q(d.get("maps_query") or f["nombre"])
    addr = ", ".join(x for x in (d.get("calle"), d.get("barrio")) if x) + (". " + d["referencia"] if d.get("referencia") else "")
    hs = f.get("horarios") or []
    now = ""
    if hs:
        h0 = hs[0]
        now = f'<p><span class="k-now" data-tz="{E(f.get("zona_tz", "America/Argentina/Buenos_Aires"))}" data-open="{h0["abre"]}" data-close="{h0["cierra"]}"{f' data-corte="{h0["corte"][0]}-{h0["corte"][1]}"' if h0.get("corte") else ""}{f' data-dias="{DIAS_NUM[h0["dias"]]}"' if h0["dias"] in DIAS_NUM else ""}></span></p>'
    rows = "".join(f'<div><dt>{E(h["que"])}</dt><dd class="k-hn">{rango_txt(h) if h.get("corte") else f'{hhmm(h["abre"])}–{hhmm(h["cierra"])}<small>hs</small>'}</dd><dd class="k-hc">{E(h["dias"])}</dd></div>' for h in hs)
    dl = f'<dl class="k-hrs">{rows}</dl>' if rows else ""
    return f'''<section class="k-visit" id="visita" aria-labelledby="h-visita">
  <div class="k-wrap k-visit-grid">
    <div class="k-map" data-k>
      <iframe src="https://www.google.com/maps?q={mq}&amp;z=16&amp;output=embed" title="Mapa de {E(f["nombre"])}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </div>
    <div class="k-visit-tx" data-k-group>
      <h2 id="h-visita" data-k>{E(f.get("titulo_visita") or "Cómo llegar")}</h2>
      <p class="k-addr" data-k>{E(addr)}</p>
      <div data-k>{now}{dl}</div>
      <p data-k><a class="k-btn" href="https://www.google.com/maps/dir/?api=1&amp;destination={mq}" target="_blank" rel="noopener">Cómo llegar {ARROW}</a></p>
    </div>
  </div>
</section>
'''

DAYS = {"Todos los días": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "Lunes a viernes": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "Lunes a sábado": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]}

def schema(f):
    d, c = f.get("direccion") or {}, f.get("contacto") or {}
    s = {"@context": "https://schema.org", "@type": f.get("schema_tipo", "LocalBusiness"), "name": f["nombre"],
         "description": f.get("descripcion_corta") or f.get("propuesta_valor")}
    if f.get("url"): s["url"] = f["url"]
    if d.get("calle"):
        s["address"] = {"@type": "PostalAddress", "streetAddress": d["calle"], "addressLocality": d.get("barrio") or d.get("ciudad", ""), "addressRegion": d.get("ciudad", "") if d.get("barrio") else f.get("ciudad", ""), "postalCode": d.get("cp", ""), "addressCountry": "AR"}
        s["hasMap"] = maps_link(f)
    else:
        s["areaServed"] = f.get("ciudad")
    if c.get("telefono"): s["telephone"] = c["telefono"]
    if c.get("email"): s["email"] = c["email"]
    if f.get("razon_social"): s["legalName"] = f["razon_social"]
    if f.get("fundacion"): s["foundingDate"] = str(f["fundacion"])
    if f.get("logo_claro") and f.get("url_demo"): s["logo"] = f["url_demo"].rstrip("/") + "/" + f["logo_claro"]
    if f.get("url_demo"): s["image"] = f["url_demo"].rstrip("/") + "/img/og.jpg"
    if f.get("geo"): s["geo"] = {"@type": "GeoCoordinates", "latitude": f["geo"][0], "longitude": f["geo"][1]}
    if f.get("area_servida"): s["areaServed"] = f["area_servida"]
    if f.get("conoce"): s["knowsAbout"] = f["conoce"]
    if f.get("redes"): s["sameAs"] = [u for u in f["redes"].values() if u]
    hs = [h for h in f.get("horarios") or [] if h["dias"] in DAYS]
    if hs:
        s["openingHoursSpecification"] = [{"@type": "OpeningHoursSpecification", "dayOfWeek": DAYS[h["dias"]], "opens": h_iso(a), "closes": h_iso(b)}
                                          for h in hs for a, b in ([(h["abre"], h["corte"][0]), (h["corte"][1], h["cierra"])] if h.get("corte") else [(h["abre"], h["cierra"])])]
    return json.dumps(s, ensure_ascii=False, indent=2)

def llms(f):
    d, c = f.get("direccion") or {}, f.get("contacto") or {}
    out = [f"# {f['nombre']}", "", f"> {f.get('propuesta_valor', '')}", "", f"- Rubro: {f.get('rubro', '')}", f"- Ciudad: {f.get('ciudad', '')}"]
    if d.get("calle"): out.append(f"- Dirección: {d['calle']}, {d.get('barrio', '')}, {d.get('ciudad', '')}")
    for h in f.get("horarios") or []: out.append(f"- Horario {h['que']}: {h['dias']}, {rango_txt(h)}")
    if c.get("whatsapp"): out.append(f"- WhatsApp: https://wa.me/{c['whatsapp']}")
    if c.get("telefono"): out.append(f"- Teléfono: {c['telefono']}")
    if c.get("email"): out.append(f"- Mail: {c['email']}")
    if f.get("servicios"):
        out += ["", "## Servicios"] + [f"- {s['nombre']}: {s.get('descripcion', '')}" for s in f["servicios"]]
    if f.get("faq"):
        out += ["", "## Preguntas frecuentes"] + [f"- {q['p']} {q['r']}" for q in f["faq"]]
    if f.get("links_extra"):
        out += ["", "## Links"] + [f"- {l['label']}: {l['href']}" for l in f["links_extra"]]
    return "\n".join(out) + "\n"

def demo_host(f, cliente):
    return (f.get("alias") or f"{cliente}-demo-web") + ".vercel.app"

def head(f, cliente):
    host = demo_host(f, cliente)
    title = f'{f["nombre"]} · {f.get("titulo_seo") or (f.get("rubro", "") + (" en " + f["ciudad"] if f.get("ciudad") else ""))}'
    desc = f.get("descripcion_corta") or f.get("propuesta_valor", "")
    sch = json.dumps(json.loads(schema(f)), ensure_ascii=False, separators=(",", ":"))
    return f'''<!-- Generado por scripts/armar-bloques.py. Muestra: robots noindex. Al pasar a producción: sacar noindex y cambiar {host} por el dominio real. -->
<meta name="robots" content="noindex, nofollow">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="https://{host}/">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="{E(f.get("color_tema", "#F6F7F8"))}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="{E(f["nombre"])}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="https://{host}/img/og.jpg">
<meta property="og:url" content="https://{host}/">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{sch}</script>
'''

def main():
    if len(sys.argv) != 2:
        print(__doc__); sys.exit(2)
    fp = pathlib.Path(sys.argv[1]); f = json.loads(fp.read_text())
    out = fp.parent / "bloques"; out.mkdir(exist_ok=True)
    (out / "footer.html").write_text(footer(f)); made = ["footer.html"]
    v = visita(f)
    if v: (out / "visita.html").write_text(v); made.append("visita.html")
    (out / "schema.json").write_text(schema(f)); (out / "llms.txt").write_text(llms(f)); made += ["schema.json", "llms.txt"]
    cliente = fp.resolve().parent.name
    (out / "head.html").write_text(head(f, cliente)); made.append("head.html")
    print("Link de la demo:", "https://" + demo_host(f, cliente))
    print("Armados en", out, ":", ", ".join(made))
    falta = [k for k in ("direccion", "horarios", "contacto", "redes", "pregunta_ia", "logo_claro", "descripcion_corta") if not f.get(k)]
    if not (fp.parent / "favicon.ico").exists(): print("Falta el favicon: python3 scripts/favicon.py", fp.parent, "<logo> [foto-og]")
    if falta: print("Sin dato (no se armó esa parte):", ", ".join(falta))
    if f.get("inventado"): print("OJO, inventado para confirmar con el cliente:", ", ".join(f["inventado"]))

if __name__ == "__main__":
    main()
