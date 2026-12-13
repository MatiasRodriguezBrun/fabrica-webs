// Poliformas: intro, hero con la planta, scroll suave y el recorrido corto del bidón 3D.
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 860px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

const giro = $('.giro');
const stage = $('.giro-stage');
const canvas = $('.giro-canvas');
const pasos = $$('.paso', giro);
const litros = $$('.litros span', giro);
const tonos = $$('.tonos li', giro);
const intro = $('.intro');
// Mismo color que .giro[data-paso] en poli.css: el agua cambia de tono con cada paso.
const OSCURO = document.documentElement.classList.contains('oscuro');
const FONDOS = OSCURO ? ['#0C1033', '#0E1640', '#0F1B4B'] : ['#E2ECF7', '#DCE8F6', '#D5E4F4'];
const hero = $('.empresa');
const PASOS = 3;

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

// ---------- Bidón 3D ----------
let bidon = null;
try {
  const { montar } = await import('./bidon.js');
  bidon = montar(canvas, { color: 'celeste', agua: 0, fondo: FONDOS[0], oscuro: OSCURO });
} catch (e) {
  document.documentElement.classList.add('no-3d');
}

// Dónde va el bidón en cada momento del recorrido (desktop / mobile).
function pose(p) {
  const m = mobile.matches;
  // p: 0..1 a lo largo de la sección, en 3 pasos.
  const paso = Math.min(PASOS - 1, Math.floor(p * PASOS));
  const sub = clamp(p * PASOS - paso);
  const base = m
    ? { x: 0, y: -15, escala: 0.6, dist: 150 }
    : { x: 25, y: 0, escala: 1, dist: 150 };
  const g = -0.5 + p * Math.PI * 2 * 1.1;             // poco más de una vuelta en todo el recorrido
  const o = { giro: g, inclina: 0, ...base };
  if (paso === 1) {                                    // 20 → 12 → 10 litros
    const k = sub < 0.34 ? 1 : sub < 0.67 ? 0.84 : 0.76;
    o.escala = base.escala * k;
    // desktop: apoyado en el piso; mobile: queda pegado al texto (Mati, 09/12)
    o.y = base.y + (m ? 1 : -1) * (1 - k) * 22 * base.escala;
  }
  // Al terminar, el bidón baja y se va: la animación se corta y sigue la web.
  // En mobile no baja: se va con el scroll, así no queda un hueco bajo el texto.
  const salida = m ? 0 : ease(clamp((p - 0.93) / 0.07));
  o.y -= salida * 26;
  return { o, paso, sub };
}

const ORDEN = ['naranja', 'azul', 'celeste', 'verde'];

let pasoActual = 0, litroActual = 0, tonoActual = -1;

function alScrollear() {
  const r = giro.getBoundingClientRect();
  const largo = r.height - innerHeight;
  const p = clamp(-r.top / largo);
  const { o, paso, sub } = pose(p);
  if (bidon) bidon.set(o);
  giro.classList.toggle('sigue', p < 0.8 && r.top < innerHeight * 0.3);
  document.body.classList.toggle('en-giro', r.bottom > 90);
  document.body.classList.toggle('en-hero', hero.getBoundingClientRect().bottom > 45);
  // El agua se llena cuando el recorrido entra en pantalla
  if (bidon && !alScrollear.lleno && r.top < innerHeight * 0.6) { alScrollear.lleno = true; bidon.set({ agua: 0.92 }); }

  if (paso !== pasoActual) {
    pasos[pasoActual].classList.remove('is-on');
    pasos[paso].classList.add('is-on');
    giro.dataset.paso = pasoActual = paso;
    if (bidon) bidon.fondo(FONDOS[paso]);
  }
  const li = sub < 0.34 ? 0 : sub < 0.67 ? 1 : 2;
  if (paso === 1 && li !== litroActual) {
    litros[litroActual].classList.remove('is-on'); litros[li].classList.add('is-on'); litroActual = li;
  }
  // Colores: en el último paso el bidón pasa por los cuatro; antes vuelve a celeste.
  let t = -1;
  if (paso === 2) t = Math.min(3, Math.floor(sub * 4));
  if (t !== tonoActual) {
    tonos.forEach((el, i) => el.classList.toggle('is-on', i === t));
    if (bidon) bidon.color(t < 0 ? 'celeste' : ORDEN[t]);
    tonoActual = t;
  }
}
addEventListener('scroll', alScrollear, { passive: true });
addEventListener('resize', alScrollear);
mobile.addEventListener('change', alScrollear);

// Un poco de inclinación hacia el mouse (solo desktop).
if (bidon && !reduce && matchMedia('(pointer: fine)').matches) {
  stage.addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth - 0.5;
    bidon.set({ inclina: -nx * 0.08 });
  });
}

// ---------- Arranque: fuentes + primer cuadro, la pantalla se llena de agua y aparece todo ----------
const fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
if (bidon) { const { o } = pose(0); bidon.ya({ ...o, y: o.y - 8, agua: 0 }); }
const tope = new Promise(r => setTimeout(r, 1300));
intro && requestAnimationFrame(() => intro.classList.add('is-llena'));
await Promise.race([Promise.all([fuentes, new Promise(r => setTimeout(r, reduce ? 0 : 850))]), tope]);
intro && intro.classList.add('is-fuera');
canvas.classList.add('is-on');
stage.classList.add('is-in');
hero.classList.add('is-in');
const esc = $('[data-escribe-ya]'); if (esc && esc.escribir) setTimeout(esc.escribir, reduce ? 0 : 500);
document.body.classList.add('is-listo');
alScrollear();
