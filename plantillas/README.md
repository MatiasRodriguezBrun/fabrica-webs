# Base para webs nuevas

Cómo pasar de un Instagram y una referencia a una web terminada, aprendido con `clientes/estilo-amoblamientos` (de cero a muestra publicada en un día).

```
1. INTAKE        IG / web actual + Google Maps (+ referencia si Mati tiene una)
1b. RELEVAMIENTO ficha.json con todo lo publicado (plantillas/relevamiento.md) + scripts/armar-bloques.py
2. BRIEF         Claude lee el Taste base y vuelve con un brief corto + 6 a 8 decisiones con recomendación
3. V1            kit + bloques de la ficha + marca + contenido real + SEO/GEO, con las decisiones que eligió Mati. Sale casi terminada: footer, contacto, cómo llegar y textos completos
4. CHEQUEO       scripts/slop-check.py + revisión propia en 1440 px y en iPhone
5. RONDAS        capturas desktop y mobile → preview → "subilo"
6. MUESTRA       link público + precio + próximos pasos para el cliente
```

El Taste base son buenas prácticas por default, no reglas fijas. No partimos del Taste base: partimos de lo que queremos lograr para ese negocio y consultamos el Taste base para decidir. Lo aprendido con Estilo (un día) y DOT (3 semanas, ~20 h de Mati) está en el kit y en el Taste base v2.

## 2. Brief con decisiones (antes de construir)
Un mensaje corto a Mati: qué es el negocio, a quién le habla, qué tiene que hacer la gente en la web, qué contenido real hay. Después, las decisiones como preguntas cerradas, cada una con la recomendación marcada, para que conteste "1A, 2 no, 3B…". Usar el "Menú de decisiones" del Taste base. Las de siempre:
1. Hero: video (lo más premium, si hay material), foto real o foto generada.
2. Tono en el dial: juguetón, intermedio o corporativo.
3. Fondo: claro (default) u oscuro (solo si las fotos tienen luz propia).
4. Cuánto movimiento: quieto, medio (entradas + reveal de títulos) o alto (además parallax/GSAP + scroll suave).
5. Preloader: no (default), o uno de menos de 1 s que tape la carga real del video/fuentes.
6. Prueba social: reseñas de Google, cinta de logos (solo si son reales y muchos), números con fuente.
7. Secciones en orden, cada una con su razón de ser.
8. Contacto: WhatsApp directo, mail, formulario (casi nunca).

## 1. Intake
- Instagram o web actual del negocio: logo, fotos, textos de los posts, servicios, tono.
- Ficha de Google Maps: nota, cantidad de reseñas, reseñas con texto, dirección, teléfono, horarios.
- Un template de referencia (Framer, Webflow) del rubro o con el ritmo que buscamos. Se copia la estructura y el ritmo, no el contenido.
- Contacto principal: casi siempre WhatsApp, sin formularios.

Los sitios externos (IG, Framer, Google) suelen estar bloqueados desde el entorno en la nube: leerlos con el navegador integrado del Mac de Mati.

## 2b. Contenido
- Lo real va primero: reseñas de Google textuales con nombre, dirección, teléfono, horarios, servicios del IG.
- Lo que falta, se inventa solo si Mati lo autoriza para esa muestra (él avisa al cliente) y se anota en la memoria del cliente para confirmarlo antes de publicar. Las IAs repiten lo que dice la web: nada inventado llega a producción.
- Fotos: es el cuello de botella. Orden de preferencia: fotos del cliente → capturas del IG → foto generada con IA (con prompt, ver abajo) → banco de imágenes. Todas a WebP, versión desktop y `-m` para mobile.

## 3. V1
Arrancar copiando la base:

```
scripts/nuevo-cliente.sh <cliente>            # copia clientes/estilo-amoblamientos
```

Después, en `clientes/<cliente>/index.html`:
1. Tokens en `:root`: colores (`--gray`, `--card`, `--dark`, acento de marca), tipografía. Grises fríos, nunca beige.
2. Logo, textos, secciones y orden según el rubro (tabla abajo).
3. Reemplazar TODAS las fotos de `img/` (las de la base son de otro cliente).
4. SEO/GEO desde la V1 con `plantillas/seo/` (ver checklist).
5. `python3 scripts/slop-check.py clientes/<cliente>` sin errores.
6. Preview: `scripts/deploy.sh <cliente>`.

### Secciones por rubro
| Rubro | Hero | Después del about | Prueba | Cierre |
| --- | --- | --- | --- | --- |
| Muebles, obras, reformas | foto de un trabajo terminado | servicios con foto que cambia | proyectos en tarjetas apiladas con reseña | WhatsApp + dirección |
| Dentista, clínica | consultorio o sonrisa real | tratamientos en acordeón | antes y después, profesionales, reseñas | turnos por WhatsApp |
| Estética, spa | ambiente o resultado | tratamientos con precio "desde" | antes y después, reseñas | reservar por WhatsApp |
| Gastronomía | plato o salón | carta destacada | fotos del lugar, reseñas | reservas / delivery |

### Kit de componentes (`plantillas/kit/`, CSS y JS sin librerías)
`scripts/nuevo-cliente.sh` copia `kit.css` y `kit.js` al cliente. Demo de todo en `plantillas/kit/index.html` (abrir con un servidor local). Se cambian solo los tokens de `:root`.

| Qué | Clases | Lo que Mati aprobó |
| --- | --- | --- |
| Header | `.k-top` (+ `.is-scrolled`, `.is-hidden`) | transparente sobre el hero, toma color al bajar; menú en peso regular que pasa a negrita al hover, sin línea ni píldora |
| Hero con video | `.k-hero` con `picture` + `video` | poster propio por tamaño, video que aparece con el primer cuadro, zoom puesto desde el inicio, texto que espera a las fuentes (0 saltos) |
| Título que aparece por líneas | `.k-line > span` | se dispara con `.is-in` en el padre |
| Aparecer al scrollear | `[data-k]`, `[data-k-group]` | lo que vive junto aparece junto, y aparece apenas asoma (si ya bajaste hasta ahí, tiene que estar) |
| Botón | `.k-btn`, `.k-dark` | un solo color (acento O negro), flecha diagonal que se acuesta |
| Acordeón | `.k-acc`, `.k-acc-item` | .72 s, curva pesada, uno abierto a la vez, foto opcional |
| Menú mobile | `.k-menu`, `.k-burger` | cortina que baja y sube suave, ítems escalonados |
| Mapa | `.k-map` + `.k-map-go` | capa "Hacé clic / Tocá para usar el mapa" para no trabar el scroll |
| Estado en vivo | `.k-now` | "Abierto/Cerrado ahora" en la hora del negocio, punto quieto |
| Contacto | `.k-contact` | dirección a Maps, WhatsApp, tel y mail clickeables |
| Cinta de logos | `.k-strip` | solo logos reales; 120 s, negro parejo, color y pausa al hover, fade 7% en bordes |
| Zoom de foto | `.k-zoom` | 4% al hover |
| Preguntale a una IA | `.k-ask` | prompt sobre la marca por idioma |

Ya no usar de la base de Estilo: pill con punto que titila, contadores, nav con texto que gira (están en la lista negra o Mati los sacó en DOT).

Tiempos y curvas: los del doc Taste base (entradas 600-900ms `cubic-bezier(0.22,1,0.36,1)`, paneles `(0.32,0.72,0,1)`, hover 150-250ms).

## 3b. V1 completa: lo que sale siempre en la primera entrega
La idea es que Mati ajuste 2 o 3 cosas, no que complete. Antes de mandar el link, todo esto tiene que estar (si el dato existe):
- [ ] `ficha.json` completa y `python3 scripts/armar-bloques.py clientes/<cliente>/ficha.json` corrido.
- [ ] `bloques/head.html` pegado en `<head>`: title, description, canonical, og, schema.
- [ ] Favicon, ícono de Apple y og.jpg: `python3 scripts/favicon.py clientes/<cliente> <isotipo> <foto>`.
- [ ] Footer de `bloques/footer.html`: secciones, contacto clickeable, redes, horario, logo, "Preguntale a una IA", legal.
- [ ] "Cómo llegar" de `bloques/visita.html` si es local a la calle.
- [ ] Botón de WhatsApp con mensaje armado si tiene WhatsApp.
- [ ] Textos reales en todas las secciones (nada de lorem ni "texto acá"); lo inventado, anotado en `inventado`.
- [ ] Fotos reales asignadas por sección (WebP desktop + `-m`), alt en todas.
- [ ] Hero con video, foto o texto + imagen, según el brief; texto que espera a las fuentes.
- [ ] `llms.txt`, `robots.txt`, `sitemap.xml` y `vercel.json` con headers de seguridad.
- [ ] `python3 scripts/slop-check.py clientes/<cliente>` sin errores y revisión en 1440 px y en iPhone.
- [ ] Deploy: `scripts/deploy.sh <cliente>` deja la demo en un link limpio, `https://<cliente>-demo-web.vercel.app` (o el `alias` de la ficha). Para que se abra sin login de Vercel: `scripts/deploy.sh <cliente> --publico`, solo con OK de Mati para ese cliente.

## 4. Rondas de feedback
- Mati manda una tanda junta: capturas de desktop y mobile marcando qué cambiar, más notas. Las capturas sirven cuando el problema es visual.
- Claude aplica todo en la preview, revisa con capturas propias en 1440 px y en iPhone, y responde una sola vez con la lista y el link.
- Cuando Mati escribe "subilo", va a producción (`--prod`).

### Checklist mobile (lo que más feedback generó)
- [ ] Header fijo al scrollear, menú del mismo color que el header, letra del menú no gigante.
- [ ] Ningún bloque sticky más alto que la pantalla.
- [ ] Carruseles con muchos ítems: nada de 20 puntitos.
- [ ] Métricas en lista (número a la izquierda), no en grilla de 2 columnas apretada.
- [ ] Hover que no queda pegado al tocar; botones que no cambian de color raro al apretarlos.
- [ ] Acordeones lentos y "pesados", que abren y cierran prolijo.
- [ ] Títulos más chicos que en desktop.

## 5. Checklist SEO / GEO (desde la V1)
- [ ] `<title>` y description con marca, rubro y ciudad (`plantillas/seo/head.html`).
- [ ] Un solo H1, H2 por sección, textos reales en el HTML (no en imágenes).
- [ ] Schema LocalBusiness + FAQPage (`plantillas/seo/schema.json`), con los mismos datos que se ven en la web.
- [ ] og:image 1200x630 y favicon.
- [ ] `alt` descriptivo en todas las fotos (las decorativas pueden ir vacías, pero no todas).
- [ ] `robots.txt`, `sitemap.xml`, canonical, `llms.txt`.
- [ ] Nombre, dirección y teléfono idénticos a los de Google Maps; link al perfil.
- [ ] Imágenes WebP con versión mobile, `loading="lazy"` salvo el hero (`fetchpriority="high"`).
- [ ] Muestra: `noindex` en `<head>` y en `vercel.json`. Producción: sacar los dos y conectar dominio.

## Prompt para foto de hero con IA (ChatGPT)
Describir la foto de referencia en inglés en este orden: tipo de foto y fotógrafo, encuadre, primer plano, fondo, luces, luz ambiente, paleta, estilo. Cerrar con "no people, no text, no logos". Pedirla cuadrada o vertical (en mobile el hero recorta los costados). ChatGPT saca hasta ~1536 px, alcanza. Ejemplo usado: ver el hilo de Estilo Amoblamientos.

## 6. Checklist de seguridad (sitio estático)
- [ ] `vercel.json` con headers: HSTS, Content-Security-Policy, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP (copiar el de `clientes/estilo-amoblamientos`).
- [ ] Nada de JS inline: todo en `app.js`, así la CSP queda en `script-src 'self'` (los JSON-LD no cuentan).
- [ ] Recursos externos solo los necesarios (hoy: Google Fonts). Cada dominio nuevo hay que sumarlo a la CSP.
- [ ] Links externos con `target="_blank" rel="noopener"`.
- [ ] Sin formularios ni datos personales: el contacto va a WhatsApp, no guardamos nada.
- [ ] No publicar dirección ni datos que el cliente no quiera mostrar (tampoco en el schema).
- [ ] Cuentas: 2FA en Vercel, GitHub, Google y NIC.ar. `VERCEL_TOKEN` solo en el entorno, nunca en el repo.
- [ ] Dominio a nombre del cliente, con renovación automática.
- [ ] Después de publicar: revisar en securityheaders.com y developer.mozilla.org/observatory.
