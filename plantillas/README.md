# Base para webs nuevas

Cómo pasar de un Instagram y una referencia a una web terminada, aprendido con `clientes/estilo-amoblamientos` (de cero a muestra publicada en un día).

```
1. INTAKE        IG / web actual + Google Maps + 1 template de referencia
2. CONTENIDO     relevar datos, reseñas, servicios y fotos; Mati marca qué se puede inventar
3. V1            copiar la base + marca + contenido real + kit de animaciones + SEO/GEO
4. RONDAS        capturas desktop y mobile → preview → "subilo" (2 o 3 tandas)
5. MUESTRA       link público + precio + próximos pasos para el cliente
6. SI CIERRA     fotos reales, ajustes de énfasis, dominio propio, sacar noindex
```

## 1. Intake
- Instagram o web actual del negocio: logo, fotos, textos de los posts, servicios, tono.
- Ficha de Google Maps: nota, cantidad de reseñas, reseñas con texto, dirección, teléfono, horarios.
- Un template de referencia (Framer, Webflow) del rubro o con el ritmo que buscamos. Se copia la estructura y el ritmo, no el contenido.
- Contacto principal: casi siempre WhatsApp, sin formularios.

Los sitios externos (IG, Framer, Google) suelen estar bloqueados desde el entorno en la nube: leerlos con el navegador integrado del Mac de Mati.

## 2. Contenido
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
5. Preview: `scripts/deploy.sh <cliente>`.

### Secciones por rubro
| Rubro | Hero | Después del about | Prueba | Cierre |
| --- | --- | --- | --- | --- |
| Muebles, obras, reformas | foto de un trabajo terminado | servicios con foto que cambia | proyectos en tarjetas apiladas con reseña | WhatsApp + dirección |
| Dentista, clínica | consultorio o sonrisa real | tratamientos en acordeón | antes y después, profesionales, reseñas | turnos por WhatsApp |
| Estética, spa | ambiente o resultado | tratamientos con precio "desde" | antes y después, reseñas | reservar por WhatsApp |
| Gastronomía | plato o salón | carta destacada | fotos del lugar, reseñas | reservas / delivery |

### Kit de componentes (todo en la base, CSS y JS sin librerías)
| Qué | Clases / dónde | Nota |
| --- | --- | --- |
| Entrada al cargar | `.ld` con `--d` (retraso en ms) | fade + subida, escalonado |
| Títulos que se escriben | `data-split` en h1/h2 | parte en palabras con máscara |
| Aparecer al hacer scroll | `.rv`, `.split` + IntersectionObserver | una sola vez |
| Botón con círculo que se expande | `.btn`, variantes `.light` y `.on-white` | hover solo con `@media (hover:hover)` para que no quede pegado en el celular |
| Nav con texto que gira | `.nav a` con dos `span` | el segundo en negrita; `data-t` reserva el ancho |
| Pill con punto que titila | `.pill.live` | "Tomando proyectos para ..." |
| Contadores | `data-count`, `data-prefix`, `data-suffix`, `data-dec` | |
| Acordeón | `[data-acc]`, `.acc-item`, `grid-template-rows 0fr→1fr` | se puede cerrar; en mobile más lento (.95s) y la foto no se mueve al cerrar |
| Servicios con foto que cambia | `[data-acc="svc"]` + `.svc-media img` | en mobile la foto va adentro del acordeón |
| Tarjetas apiladas | `.stack .card` sticky + escala al scrollear | en mobile cada tarjeta tiene que entrar entera en la pantalla |
| Carrusel de reseñas | `.track`, `.slide`, `.dots` / `.prog` | desktop: puntos por página; mobile: línea de progreso y se asoma la siguiente |
| Header mobile | `.mbar` fijo + `.menu` pantalla completa | mismo negro que el menú |
| Botón flotante de WhatsApp | `.fab` | aparece después del hero |
| Footer "Preguntale a una IA" | `.ask` | logos oficiales y prompt sobre la marca |
| Movimiento reducido | `prefers-reduced-motion` | apaga todo |

Tiempos y curvas: los del doc Taste base (entradas 600-900ms `cubic-bezier(0.22,1,0.36,1)`, paneles `(0.32,0.72,0,1)`, hover 150-250ms).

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
