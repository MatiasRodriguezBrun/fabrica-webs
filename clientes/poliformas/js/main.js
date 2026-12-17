// Poliformas: intro, hero con la planta, scroll suave y colores del catálogo.
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = $('.intro');
const hero = $('.empresa');

// ---------- Scroll suave (Lenis), solo con puntero fino ----------
let lenis = null;
if (!reduce && window.Lenis && matchMedia('(pointer: fine)').matches) {
  lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -60, duration: 1.6 });
  }));
}

// ---------- Texto que se va escribiendo (empresa) ----------
$$('[data-escribe]').forEach(el => {
  const partes = [];
  const envolver = nodo => {
    [...nodo.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const w = document.createElement('span'); w.className = 'w'; w.textContent = t; frag.append(w); partes.push(w);
        });
        n.replaceWith(frag);
      } else envolver(n);
    });
  };
  envolver(el);
  const escribir = () => partes.forEach((w, i) => setTimeout(() => w.classList.add('on'), reduce ? 0 : 120 + i * 55));
  if ('escribeYa' in el.dataset) { el.escribir = escribir; return; }   // el del hero arranca al terminar la carga
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { escribir(); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }).observe(el);
});

// ---------- Colores de cada modelo: flechas + etiquetas ----------
// Cuando lleguen las fotos por color: data-fotos='{"Naranja":"img/colores/hq-naranja.webp",...}' en el .modelo
$$('.modelo').forEach(mod => {
  const items = $$('.colores li', mod);
  const img = $('.modelo-foto img', mod);
  const fotos = mod.dataset.fotos ? JSON.parse(mod.dataset.fotos) : {};
  let i = items.findIndex(li => li.classList.contains('is-on'));
  const ir = n => {
    items[i].classList.remove('is-on');
    i = (n + items.length) % items.length;
    items[i].classList.add('is-on');
    const src = fotos[items[i].textContent.trim()];
    if (src && img) { img.classList.add('cambia'); setTimeout(() => { img.src = src; img.classList.remove('cambia'); }, 250); }
  };
  $$('.col-flecha', mod).forEach(b => b.addEventListener('click', () => ir(i + +b.dataset.dir)));
  items.forEach((li, k) => li.addEventListener('click', () => ir(k)));
});

// Mapa: no se traga la rueda mientras bajás. Un clic lo activa; al salir con el mouse vuelve a quedar quieto.
$$('.k-map').forEach(m => {
  m.addEventListener('click', () => m.classList.add('activo'));
  m.addEventListener('mouseleave', () => m.classList.remove('activo'));
});

// Header: transparente sobre el hero, barra flotante después.
function alScrollear() {
  const abajo = hero.getBoundingClientRect().bottom;
  // Transparente solo arriba de todo (sobre el cielo); al bajar, la barra flotante con fondo.
  document.body.classList.toggle('en-giro', scrollY < 60);
  document.body.classList.toggle('en-hero', abajo > 45);
}
addEventListener('scroll', alScrollear, { passive: true });
addEventListener('resize', alScrollear);

// ---------- Arranque: fuentes + primer cuadro, la pantalla se llena de agua y aparece todo ----------
const fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
const tope = new Promise(r => setTimeout(r, 1300));
intro && requestAnimationFrame(() => intro.classList.add('is-llena'));
await Promise.race([Promise.all([fuentes, new Promise(r => setTimeout(r, reduce ? 0 : 850))]), tope]);
intro && intro.classList.add('is-fuera');
hero.classList.add('is-in');
const esc = $('[data-escribe-ya]'); if (esc && esc.escribir) setTimeout(esc.escribir, reduce ? 0 : 500);
document.body.classList.add('is-listo');
alScrollear();
