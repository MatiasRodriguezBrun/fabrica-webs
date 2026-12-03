(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mobile = matchMedia('(max-width: 760px)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Video del hero: versión cuadrada y liviana en celular */
  var video = $('#heroVideo');
  if (mobile.matches) { video.src = 'img/hero-m.mp4'; }
  if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
  var vp = video.play && video.play(); if (vp && vp.catch) vp.catch(function () {});

  /* Header */
  var top = $('#top');
  addEventListener('scroll', function () { top.classList.toggle('scrolled', scrollY > 8); }, { passive: true });

  /* Horario de hoy, en hora de Buenos Aires */
  try {
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
    var h = now.getHours() + now.getMinutes() / 60;
    var open = h >= 10 && h < 22;
    $('#hState').textContent = open ? 'Abierto' : 'Cerrado';
    $('#hText').textContent = open ? 'hasta las 22 h' : 'abre a las 10 h';
    if (!open) $('#hours').classList.add('closed');
  } catch (e) {}

  /* Marcas reales con su piso (muestra de la web actual) */
  var B = [
    ['Lacoste','Moda','1','lacoste-1'],["Levi's",'Moda','1','levis-1'],['Paula Cahen D’Anvers','Moda','2','paulacahen'],['Markova','Moda','1','markova-1'],['Wanama','Moda','1','wanama-2'],['Selú','Moda','1','selu-1'],['Equus','Moda','1','equus'],['Macowens','Moda','2','macowens'],['Tascani','Moda','2','tascani'],['Penguin','Moda','2','penguin'],
    ['Converse','Calzado y deporte','2','converse'],['Crocs','Calzado y deporte','2','crocs'],['Grimoldi','Calzado y deporte','1','grimoldi'],['Puma','Calzado y deporte','1','puma'],
    ['Samsung','Tecnología','1','samsung'],['Motorola','Tecnología','1','motorola'],['Frávega','Tecnología','2','fravega'],['OneClick','Tecnología','1','oneclick'],
    ['Isadora','Belleza','2','isadora-1'],['Pandora','Belleza','1','pandora-logo'],['Prüne','Belleza','2','prune'],['Más Visión','Belleza','1','mas-vision'],
    ['Home Collection','Hogar','2','homecollection'],['La Cardeuse','Hogar','1','lacardeuse'],['Simmons','Hogar','2','simmons-1'],
    ['Cheeky','Chicos','1','cheeky-1'],['El Mundo del Juguete','Chicos','2','el-mundo-del-juguete'],['Neverland','Chicos','3','neverland'],
    ['Starbucks','Comer','PB','starbucks-ok'],['Havanna','Comer','2','havanna'],["McDonald's",'Comer','3','mcdonalds'],['Mostaza','Comer','3','mostaza'],['KFC','Comer','3','kfc'],
    ['Swiss Medical','Servicios','PB','swiss-medical'],['Vacunar','Servicios','PB','vacunar'],['Santander','Servicios','PB','santander'],['Cinemark Hoyts','Servicios','3','cinemark-logo-web']
  ];
  var cats = ['Todas'].concat(B.map(function (b) { return b[1]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
  var st = { c: 'Todas', q: '' };
  var fname = function (f) { return f === 'PB' ? 'Planta baja' : 'Piso ' + f; };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var tabs = $('#tabs'), rail = $('#rail');
  cats.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = c;
    b.setAttribute('aria-selected', c === st.c);
    b.onclick = function () { st.c = c; $$('.tab', tabs).forEach(function (x) { x.setAttribute('aria-selected', x === b); }); render(true); };
    tabs.appendChild(b);
  });
  function render(anim) {
    var q = norm(st.q.trim());
    var list = B.filter(function (b) { return (st.c === 'Todas' || b[1] === st.c) && (!q || norm(b[0]).indexOf(q) > -1); });
    rail.innerHTML = list.length ? list.map(function (b) {
      return '<a class="card" href="#marcas" draggable="false" title="Ficha de ' + b[0] + ' (próximamente)"><img src="img/logos/' + b[3] + '.webp" alt="" width="300" height="225" loading="lazy"><span class="n">' + b[0] + '</span><span class="meta"><span class="floor">' + fname(b[2]) + '</span>' + b[1] + '</span></a>';
    }).join('') : '<p class="empty">No encontramos esa marca en la muestra. En la web final van a estar las ~150.</p>';
    rail.scrollLeft = 0;
    $('#count').textContent = list.length + ' de ' + B.length + ' marcas de muestra · la web final carga las ~150 desde el CMS';
    if (anim && window.gsap && !reduce) gsap.from($$('.card', rail).slice(0, 8), { y: 24, opacity: 0, duration: .6, ease: 'power3.out', stagger: .05 });
  }
  $('#q').addEventListener('input', function (e) { st.q = e.target.value; render(false); });
  render(false);
  var step = function () { return Math.max(240, rail.clientWidth * .8); };
  $('#prev').onclick = function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); };
  $('#next').onclick = function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); };
  rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') $('#next').click(); if (e.key === 'ArrowLeft') $('#prev').click(); });
  /* Arrastrar con el mouse */
  (function () {
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', function () { if (!down) return; down = false; rail.classList.remove('drag'); });
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  })();

  /* Plano por piso */
  $$('#ftabs .tab').forEach(function (b) {
    b.onclick = function () {
      $$('#ftabs .tab').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      var img = $('#mapImg'); img.classList.add('out');
      setTimeout(function () {
        img.onload = function () { img.classList.remove('out'); };
        img.src = 'img/mapa/' + b.dataset.map + '.webp';
        img.alt = 'Plano de ' + b.textContent.toLowerCase() + ' con locales, servicios y gastronomía';
      }, 220);
    };
  });

  /* Menú celular */
  var scrim = $('#scrim'), menu = $('#menu');
  function openM() { menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); scrim.classList.add('open'); if (window.lenis) lenis.stop(); $('#closeMenu').focus(); }
  function closeM() { menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); scrim.classList.remove('open'); if (window.lenis) lenis.start(); }
  $('#openMenu').onclick = openM; $('#closeMenu').onclick = closeM; scrim.onclick = closeM;
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeM(); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeM); });

  /* Idiomas (en el prototipo solo avisa) */
  var toast = $('#toast'), tt;
  function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  $$('.lang button').forEach(function (b) {
    b.onclick = function () {
      $$('.lang button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      if (b.dataset.l !== 'ES') say(b.dataset.l === 'EN' ? 'La versión en inglés se carga en Framer, con su propia URL.' : 'A versão em português será carregada no Framer, com URL própria.');
    };
  });

  /* Preguntale a la IA */
  var prompt = encodeURIComponent('¿Qué puedo hacer en DOT Baires Shopping (Vedia 3626, Saavedra, Buenos Aires)? Contame marcas, gastronomía, Ronda, cine, servicios, horarios y estacionamiento.');
  $('#ai').innerHTML = [['ChatGPT', 'https://chatgpt.com/?q=' + prompt], ['Claude', 'https://claude.ai/new?q=' + prompt], ['Perplexity', 'https://www.perplexity.ai/search?q=' + prompt], ['Gemini', 'https://gemini.google.com/app']]
    .map(function (a) { return '<a href="' + a[1] + '" target="_blank" rel="noopener">' + a[0] + '</a>'; }).join('');

  /* ---------- Movimiento ---------- */
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* Scroll suave */
  if (window.Lenis) {
    var lenis = window.lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = $(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -(top.offsetHeight + 4), duration: 1.4 });
      });
    });
  }

  var ease = 'power3.out';

  /* Hero: palabras que suben y video que se recorta en la hoja */
  gsap.from('.hero h1 .w', { yPercent: 60, opacity: 0, filter: 'blur(8px)', duration: 1, ease: ease, stagger: .08, delay: .15 });
  gsap.from(['#heroLead', '#heroCtas'], { y: 20, opacity: 0, duration: .9, ease: ease, stagger: .1, delay: .7 });

  var mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 761px)', mob: '(max-width: 760px)' }, function (ctx) {
    var desk = ctx.conditions.desk;
    var tl = gsap.timeline({
      scrollTrigger: { trigger: '#heroPin', start: 'top top+=' + top.offsetHeight, end: '+=110%', scrub: 0.6, pin: true, anticipatePin: 1 }
    });
    tl.to('#heroMedia', {
      clipPath: desk ? 'inset(7% 3% 7% 47% round 0vw 22vw 0vw 22vw)' : 'inset(52% 5% 4% 5% round 0vw 26vw 0vw 26vw)',
      ease: 'none'
    }, 0)
      .to('#heroShade', { opacity: 0, ease: 'none' }, 0)
      .to('#heroCopy', { color: '#1C1B19', ease: 'none' }, 0.1)
      .to(['#hint', '#heroCap'], { opacity: 0, duration: .2 }, 0)
      .to('#heroVideo', { scale: 1.08, ease: 'none' }, 0);
    return function () { gsap.set(['#heroMedia', '#heroShade', '#heroCopy', '#heroVideo', '#hint', '#heroCap'], { clearProps: 'all' }); };
  });

  /* Entradas suaves */
  $$('[data-r]').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.from('.tile', { y: 50, opacity: 0, duration: .9, ease: ease, stagger: .08, scrollTrigger: { trigger: '#todo', start: 'top 85%', once: true } });
  gsap.from('.card', { y: 30, opacity: 0, duration: .7, ease: ease, stagger: .05, scrollTrigger: { trigger: '#rail', start: 'top 88%', once: true } });

  /* Qué es el DOT: se ilumina palabra por palabra */
  var man = $('#manifest');
  (function split(node) {
    $$(':scope > *', node).forEach(split);
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'mw'; s.textContent = part; frag.appendChild(s);
      });
      n.parentNode.replaceChild(frag, n);
    });
  })(man);
  gsap.fromTo($$('.mw', man), { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: man, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* Pilares: palabra gigante que se desliza y foto con parallax */
  $$('.pillar').forEach(function (p) {
    var big = $('.big', p), dir = +big.dataset.x || -1;
    gsap.fromTo(big, { xPercent: dir * -8 }, { xPercent: dir * 8, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    var img = $('[data-par]', p);
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('.pph', p), { clipPath: 'inset(12% 12% 12% 12%)', duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 75%', once: true } });
  });

  /* Novedades: cada panel se achica cuando lo tapa el siguiente */
  mm.add('(min-width: 761px)', function () {
    var panels = $$('.panel-n');
    panels.forEach(function (pn, i) {
      if (i === panels.length - 1) return;
      gsap.to(pn, { scale: .94, ease: 'none', scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top ' + (top.offsetHeight + 40), scrub: true } });
    });
  });
  mm.add('(max-width: 760px)', function () {
    $$('.panel-n').forEach(function (pn) { gsap.from(pn, { y: 50, opacity: 0, duration: .9, ease: ease, scrollTrigger: { trigger: pn, start: 'top 88%', once: true } }); });
  });

  /* Historia: recorrido horizontal en desktop */
  mm.add('(min-width: 761px)', function () {
    var track = $('#track');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '#histPin', start: 'top top+=' + top.offsetHeight, end: function () { return '+=' + dist(); }, scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 } });
  });

  /* Años y números que cuentan */
  $$('[data-count]').forEach(function (el) {
    var to = +el.dataset.count, o = { v: to - 12 };
    gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '#histPin', start: 'top 70%', once: true } });
  });
  var fmt = new Intl.NumberFormat('es-AR');
  $$('[data-n]').forEach(function (el) {
    var to = +el.dataset.n, pre = el.dataset.pre || '', o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = pre + fmt.format(Math.round(o.v)); }, scrollTrigger: { trigger: '#facts', start: 'top 85%', once: true } });
  });

  /* Footer: las hojas del logo se arman */
  gsap.from('#leaves i', { y: 60, rotate: 0, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', stagger: .12, scrollTrigger: { trigger: '#leaves', start: 'top 92%', once: true } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
