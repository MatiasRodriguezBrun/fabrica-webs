# Relevamiento: de la web actual, el IG y Google Maps a la ficha

Objetivo: que la V1 salga casi terminada y Mati solo ajuste 2 o 3 cosas. Todo lo que el negocio ya tiene publicado se releva antes de diseñar y va a `clientes/<cliente>/ficha.json` (modelo: `plantillas/ficha.ejemplo.json`). Con la ficha, `scripts/armar-bloques.py` arma el footer, "Cómo llegar", el schema y el llms.txt.

Los sitios externos (IG, Google Maps, muchas webs) están bloqueados desde la nube: leerlos con el navegador integrado del Mac de Mati o con el agente web-fetch.

## Qué relevar y de dónde

| Dato | Dónde buscarlo | Va en |
| --- | --- | --- |
| Propuesta de valor: qué es, para quién, qué lo diferencia | Bio de IG, home y "nosotros" de la web, reseñas (qué elogian) | Hero, meta description, llms.txt |
| Servicios o productos, con nombre real | Web, posts y destacados de IG, carta | Secciones, acordeón, schema |
| Dirección y si es local a la calle | Google Maps, footer de la web | Footer, "Cómo llegar", schema |
| Horarios (por tipo si hay: locales, cocina, turnos) | Google Maps, web | "Cómo llegar" con estado en vivo, footer, schema |
| WhatsApp, teléfono, mail | Botones de la web, bio de IG, Maps | Footer, CTA, botón flotante |
| Redes | Links de la web, IG | Footer |
| Reseñas con nombre y nota | Google Maps | Prueba social |
| Fotos útiles y qué muestra cada una | IG, web, Maps | Hero, secciones (anotar cuál sirve para qué) |
| Logo (versión clara y oscura) y colores | Web, IG | Header, footer, tokens |
| Lo que hoy está roto o sobra | Web actual (auditoría rápida) | Brief: "antes y después" |
| Links propios (franquicias, "trabajá con nosotros", comercializá tu local) | Footer de la web | Footer, links extra |

## Si existe el dato, va (y es clickeable)
- Dirección → link a Google Maps. Si es local a la calle: sección "Cómo llegar" con mapa, horarios y botón de ruta.
- WhatsApp → `wa.me` con un mensaje armado. Un 0800 no tiene WhatsApp: va como `tel:`.
- Teléfono → `tel:`. Mail → `mailto:`.
- Horarios → estado "Abierto/Cerrado ahora" en la hora del negocio.
- Redes → con su ícono, en el footer.
- Siempre: "Preguntale a una IA sobre <el negocio>" con ChatGPT, Claude, Perplexity, Gemini y Grok, y un prompt concreto (nombre, dirección, qué querés saber).
- Si NO existe (o el cliente no lo quiere mostrar, como Estilo con su local): no se pone, ni en la web ni en el schema.

## Antes del brief
- `ficha.json` completa, con `fuente` de cada dato y `inventado` con lo que falta confirmar.
- Correr `python3 scripts/armar-bloques.py clientes/<cliente>/ficha.json` y pegar los bloques en la V1.
- Con eso, el brief a Mati ya puede decir qué hay, qué falta y qué se propone.
