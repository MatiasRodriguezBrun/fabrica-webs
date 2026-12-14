/* Kit de la fábrica — comportamiento de los componentes de kit.css
   Única librería: lenis.min.js (scroll suave). Cargar <script src="lenis.min.js" defer></script> y después <script src="kit.js" defer></script> (CSP script-src 'self').
   En <head>, antes del CSS: <script>document.documentElement.classList.add('js')</script>
   (o, con CSP estricta, ponerlo como primera línea de un kit-head.js sin defer). */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = matchMedia('(max-width: 860px)');

  /* Scroll suave y pesado como Refit (Lenis de Framer, intensidad 8 = duration .8).
     Solo con mouse o trackpad: en celular el scroll queda nativo. Necesita lenis.min.js antes de kit.js. */
  if (!reduce && window.Lenis && matchMedia('(pointer:fine)').matches) new Lenis({ duration: .8, anchors: true, autoRaf: true });

  /* Hero: el video arranca apenas puede y aparece recién con el primer cuadro pintado.
     El texto espera a las fuentes (máximo 1,2 s) para no saltar. */
  var hero = $('.k-hero');
  if (hero) {
    var v = $('video', hero);
    if (v) {
      var show = function () { v.classList.add('is-on'); };
      v.muted = true; v.playsInline = true;
      if (v.readyState >= 2) show(); else v.addEventListener('loadeddata', show, { once: true });
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    var go = function () { hero.classList.add('is-in'); };
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { requestAnimationFrame(go); });
  }

  /* Header: toma color al pasar el hero. Nunca se esconde, ni en desktop ni en mobile (Mati, 09/12) */
  var top = $('.k-top');
  if (top) {
    var lastY = 0;
    var onScroll = function () {
      var y = scrollY;
      top.classList.toggle('is-scrolled', y > 40);
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Menú mobile */
  var menu = $('.k-menu');
  if (menu) {
    $$(':scope > *', menu).forEach(function (el, i) { el.style.setProperty('--i', i); });
    var setMenu = function (o) {
      menu.classList.toggle('is-open', o); menu.setAttribute('aria-hidden', !o);
      $$('.k-burger').forEach(function (b) { b.setAttribute('aria-expanded', o); });
      document.body.classList.toggle('k-menu-open', o);
      document.body.style.overflow = o ? 'hidden' : '';
    };
    $$('.k-burger').forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
    $$('.k-close, a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* Aparecer al scrollear. data-k-group en un contenedor: todo lo de adentro aparece JUNTO
     (texto + botones de un bloque nunca dependen de seguir bajando). */
  var targets = $$('[data-k], [data-k-lines]');
  $$('[data-k-group]').forEach(function (g) { $$('[data-k]', g).forEach(function (el, i) { el.style.setProperty('--i', i); }); });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var g = e.target.closest('[data-k-group]');
        (g ? [g].concat($$('[data-k]', g)) : [e.target]).forEach(function (el) { el.classList.add('is-in'); io.unobserve(el); });
      });
    }, { rootMargin: '0px 0px -2% 0px' } /* aparece apenas asoma: si ya bajaste hasta ahí, tiene que estar */);
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }
  $$('.k-line').forEach(function (l) { $$('span', l).forEach(function (s, i) { if (!s.style.getPropertyValue('--i')) s.style.setProperty('--i', i); }); });

  /* Fotos: nunca aparecen de golpe. Se precargan 1500 px antes y cada una entra con fundido
     recién cuando está cargada, decodificada y en pantalla (Safari decodifica tarde y salta). */
  var ready = function (i) {
    var p = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(function (r) { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
    return p.then(function () { return i.decode ? i.decode().catch(function () {}) : 0; });
  };
  var show = function (i) { i.classList.remove('k-wait'); i.classList.add('k-lo'); };
  var pics = $$('img[loading="lazy"]');
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.loading = 'eager'; pio.unobserve(e.target); } }); }, { rootMargin: '1500px 0px' });
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; fio.unobserve(e.target); ready(e.target).then(function () { requestAnimationFrame(function () { show(e.target); }); }); }); }, { rootMargin: '0px 0px -4% 0px' });
    pics.forEach(function (i) {
      if (i.closest('.k-cinta')) return;
      pio.observe(i);
      if (!reduce && i.getBoundingClientRect().top > innerHeight) { i.classList.add('k-wait'); fio.observe(i); }
    });
  }

  /* Cinta de fotos: se precarga entera al acercarse y entra completa con un fundido de 1,6 s
     recién cuando todas sus fotos están decodificadas (si no, en celular entra trabada); en celular va más rápido (--k-cinta-sm)
     y se puede arrastrar con el dedo (frena, la movés, al soltar sigue). */
  $$('.k-cinta').forEach(function (tk) {
    var tt = $('.k-cinta-track', tk), sx = null, st = 0;
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { $$('img', tk).forEach(function (i) { i.loading = 'eager'; }); tio.disconnect(); } }, { rootMargin: '1500px 0px' });
      tio.observe(tk);
      var all = Promise.race([Promise.all($$('img', tk).map(ready)), new Promise(function (r) { setTimeout(r, 3000); })]);
      var sio = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; sio.disconnect(); all.then(function () { requestAnimationFrame(function () { tk.classList.add('is-in'); }); }); }, { rootMargin: '0px 0px -10% 0px' });
      sio.observe(tk);
    }
    var an = function () { return tt.getAnimations ? tt.getAnimations()[0] : null; };
    tk.addEventListener('touchstart', function (e) { var a = an(); if (!a) return; sx = e.touches[0].clientX; st = a.currentTime; a.pause(); }, { passive: true });
    tk.addEventListener('touchmove', function (e) {
      var a = an(); if (sx === null || !a) return;
      var d = a.effect.getTiming().duration, l = tt.scrollWidth / 2 + parseFloat(getComputedStyle(tt).columnGap || 0) / 2;
      a.currentTime = ((st - (e.touches[0].clientX - sx) * d / l) % d + d) % d;
    }, { passive: true });
    var end = function () { var a = an(); if (sx === null || !a) return; sx = null; a.play(); };
    tk.addEventListener('touchend', end); tk.addEventListener('touchcancel', end);
  });

  /* Acordeón: uno abierto a la vez */
  $$('.k-acc').forEach(function (acc) {
    $$('.k-acc-item > button', acc).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentElement, open = !item.classList.contains('is-open');
        $$('.k-acc-item.is-open', acc).forEach(function (o) { o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open);
      });
    });
  });

  /* Mapa: se usa directo, sin capa de "tocá para usar" (Mati, 09/12) */

  /* Estado "Abierto ahora / Cerrado" en la hora del negocio.
     <span class="k-now" data-tz="America/Argentina/Buenos_Aires" data-open="10" data-close="22"></span>
     Opcionales: data-corte="12.5-13.5" (corte al mediodía) y data-dias="1-5" (0 = domingo). */
  $$('.k-now').forEach(function (el) {
    var tz = el.dataset.tz || 'America/Argentina/Buenos_Aires';
    var parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', weekday: 'short', hour12: false, timeZone: tz }).formatToParts(new Date());
    var get = function (t) { var x = parts.filter(function (p) { return p.type === t; })[0]; return x ? x.value : ''; };
    var h = (Number(get('hour')) % 24) + Number(get('minute')) / 60;
    var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var o = Number(el.dataset.open), c = Number(el.dataset.close || 24);
    var isOpen = c > o ? h >= o && h < c : h >= o || h < c;
    if (el.dataset.corte) { var cc = el.dataset.corte.split('-').map(Number); if (h >= cc[0] && h < cc[1]) isOpen = false; }   /* corte al mediodía */
    if (el.dataset.dias) { var dd = el.dataset.dias.split('-').map(Number); if (dia < dd[0] || dia > dd[1]) isOpen = false; } /* 1-5 = lunes a viernes */
    el.classList.toggle('is-closed', !isOpen);
    el.textContent = isOpen ? (el.dataset.openText || 'Abierto ahora') : (el.dataset.closedText || 'Cerrado ahora');
  });

  /* Cinta: si las imágenes no alcanzan para el loop, duplicar el contenido una vez */
  $$('.k-strip-track').forEach(function (t) {
    if (t.dataset.dup) return; t.dataset.dup = 1;
    Array.prototype.slice.call(t.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
  });
})();
