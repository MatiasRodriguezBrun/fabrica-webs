# Fábrica de webs

Una carpeta por cliente en `clientes/`. Cada carpeta es un proyecto de Vercel con el mismo nombre.

## Proceso por web
Paso a paso detallado, kit de componentes y checklists: `plantillas/README.md`. Para arrancar un cliente nuevo desde la base: `scripts/nuevo-cliente.sh <cliente>`.

1. Brief corto: qué es el negocio, a quién le habla, qué tiene que hacer la gente en la web.
2. Plan de la web (secciones, look, fotos) y OK de Mati antes de construir.
3. Construcción siguiendo el Taste base: fondo claro, foto real, un solo acento, movimiento con trabajo.
4. Preview en Vercel: `scripts/deploy.sh <cliente>` devuelve el link para mostrarle al cliente.
5. Cambios y nueva preview hasta que el cliente apruebe.
6. Producción: `scripts/deploy.sh <cliente> --prod`, conectar el dominio del cliente y pasarle los registros DNS.

## Hosting
- Previews y prototipos: Vercel, plan gratis.
- Producción de clientes que pagan: Vercel Pro o Cloudflare Pages (el plan gratis de Vercel no permite uso comercial). Se decide al pasar cada web a producción.
- El `vercel.json` de la raíz apaga los deploys automáticos desde GitHub: sin él, cada push o merge a main publicaría la raíz del repo en producción de todos los proyectos y pisaría las webs. Se publica solo con `scripts/deploy.sh`.
- Las previews llevan `noindex` para que Google no las indexe.

## Clientes
| Carpeta | Cliente | Estado |
| --- | --- | --- |
| `dot-baires` | DOT Baires Shopping (vía FeedGuru) | Prototipo v2 de la home. La web final va en Framer. |
| `estilo-amoblamientos` | Estilo Amoblamientos (La Plata, muebles a medida) | Muestra para cerrar la venta, estructura del template Refit de Framer. |
| `estilo-amoblamientos-v2` | Estilo Amoblamientos, versión interna | Original + radios más chicos, frase de 17 años, cinta 4:5, videos y antes/después de muestra. No es para el cliente. |
| `estilo-amoblamientos-v3` | Estilo Amoblamientos, versión con el feedback de Juan | v2 sin videos ni antes/después + textos de la reunión, sección para arquitectos, proyectos como historias. |
