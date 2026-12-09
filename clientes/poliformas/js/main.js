// Poliformas: intro, scroll suave, texto que se escribe y header sobre el hero.
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = $('.intro');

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
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { escribir(); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }).observe(el);
});

// ---------- Header y guía de scroll sobre el hero ----------
const hero = $('.hero');
function alScrollear() {
  const r = hero.getBoundingClientRect();
  document.body.classList.toggle('en-giro', r.bottom > 90);   // header transparente mientras se ve el hero
  hero.classList.toggle('sigue', scrollY < 40);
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
document.body.classList.add('is-listo');
alScrollear();
