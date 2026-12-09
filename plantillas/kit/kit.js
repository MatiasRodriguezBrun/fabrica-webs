/* Kit de la fábrica — comportamiento de los componentes de kit.css
   Sin librerías. Cargar con <script src="kit.js" defer></script> (CSP script-src 'self').
   En <head>, antes del CSS: <script>document.documentElement.classList.add('js')</script>
   (o, con CSP estricta, ponerlo como primera línea de un kit-head.js sin defer). */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = matchMedia('(max-width: 860px)');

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

  /* Header: toma color al pasar el hero y se esconde al bajar rápido */
  var top = $('.k-top');
  if (top) {
    var lastY = 0;
    var onScroll = function () {
      var y = scrollY;
      top.classList.toggle('is-scrolled', y > 40);
      top.classList.toggle('is-hidden', y > lastY && y > innerHeight * 1.2 && !document.body.classList.contains('k-menu-open'));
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

  /* Mapa: se activa con un clic/toque para no trabar el scroll; se desactiva al salir */
  $$('.k-map').forEach(function (m) {
    var b = $('.k-map-go', m);
    if (b) b.addEventListener('click', function () { m.classList.add('is-on'); });
    m.addEventListener('mouseleave', function () { m.classList.remove('is-on'); });
  });

  /* Estado "Abierto ahora / Cerrado" en la hora del negocio.
     <span class="k-now" data-tz="America/Argentina/Buenos_Aires" data-open="10" data-close="22"></span> */
  $$('.k-now').forEach(function (el) {
    var tz = el.dataset.tz || 'America/Argentina/Buenos_Aires';
    var h = Number(new Intl.DateTimeFormat('es-AR', { hour: 'numeric', hour12: false, timeZone: tz }).format(new Date()));
    var o = Number(el.dataset.open), c = Number(el.dataset.close || 24);
    var isOpen = c > o ? h >= o && h < c : h >= o || h < c;
    el.classList.toggle('is-closed', !isOpen);
    el.textContent = isOpen ? (el.dataset.openText || 'Abierto ahora') : (el.dataset.closedText || 'Cerrado ahora');
  });

  /* Cinta: si las imágenes no alcanzan para el loop, duplicar el contenido una vez */
  $$('.k-strip-track').forEach(function (t) {
    if (t.dataset.dup) return; t.dataset.dup = 1;
    Array.prototype.slice.call(t.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
  });
})();
