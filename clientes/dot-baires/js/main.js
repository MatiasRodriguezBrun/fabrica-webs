(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mobile = matchMedia('(max-width: 860px)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = !!(window.gsap && window.ScrollTrigger);

  /* Video del hero: versión liviana en celular */
  var video = $('#heroVideo');
  function startVideo() {
    if (reduce || video.dataset.go) return; video.dataset.go = 1;
    video.src = mobile.matches ? ROOT + 'img/hero-m.mp4' : ROOT + 'img/hero.mp4';
    video.addEventListener('playing', function () { video.classList.add('on'); }, { once: true });
    var vp = video.play && video.play(); if (vp && vp.catch) vp.catch(function () {});
  }

  /* Header transparente que toma color al bajar */
  var top = $('#top'), lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle('scrolled', y > window.innerHeight * 0.75);
    top.classList.toggle('hide', y > lastY && y > window.innerHeight * 1.2 && !document.body.classList.contains('menu-open'));
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Horario de hoy, en hora de Buenos Aires */
  try {
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
    var h = now.getHours() + now.getMinutes() / 60;
    var open = h >= 10 && h < 22;
  } catch (e) {}

  /* Idioma (prototipo: solo cambia el estado visual) */
  var lang = $('#lang'), lbtn = $('.lang-btn', lang);
  function setLang(o) { lang.classList.toggle('open', o); lbtn.setAttribute('aria-expanded', o); }
  lbtn.onclick = function (e) { e.stopPropagation(); setLang(!lang.classList.contains('open')); };
  document.addEventListener('click', function (e) { if (!lang.contains(e.target)) setLang(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setLang(false); });

  /* Menú celular */
  var menu = $('#menu');
  function setMenu(o) {
    menu.classList.toggle('open', o); menu.setAttribute('aria-hidden', !o);
    $('#openMenu').setAttribute('aria-expanded', o); document.body.classList.toggle('menu-open', o);
    if (lenis) { o ? lenis.stop() : lenis.start(); }
  }
  $('#openMenu').onclick = function () { setMenu(true); };
  $('#closeMenu').onclick = function () { setMenu(false); };
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Marcas reales con su piso (muestra de la web actual) */
  var B = [
    ['Lacoste','Unisex','1','lacoste-1'],["Levi's",'Unisex','1','levis-1'],['Paula Cahen D’Anvers','Mujer','2','paulacahen'],['Markova','Mujer','1','markova-1'],['Wanama','Mujer','1','wanama-2'],['Selú','Mujer','1','selu-1'],['Equus','Hombre','1','equus'],['Macowens','Hombre','2','macowens'],['Tascani','Hombre','2','tascani'],['Penguin','Hombre','2','penguin'],
    ['Converse','Unisex','2','converse'],['Crocs','Calzado','2','crocs'],['Grimoldi','Calzado','1','grimoldi'],['Puma','Deporte','1','puma'],
    ['Samsung','Tecnología','1','samsung'],['Motorola','Tecnología','1','motorola'],['Frávega','Tecnología','2','fravega'],['OneClick','Tecnología','1','oneclick'],
    ['Isadora','Belleza','2','isadora-1'],['Pandora','Accesorios','1','pandora-logo'],['Prüne','Mujer','2','prune'],['Más Visión','Salud','1','mas-vision'],
    ['Home Collection','Hogar y Deco','2','homecollection'],['La Cardeuse','Hogar y Deco','1','lacardeuse'],['Simmons','Hogar y Deco','2','simmons-1'],
    ['Cheeky','Niños','1','cheeky-1'],['El Mundo del Juguete','Niños','2','el-mundo-del-juguete'],['Neverland','Entretenimiento','3','neverland'],
    ['Starbucks','Gastronomía','PB','starbucks-ok'],['Havanna','Gastronomía','2','havanna'],["McDonald's",'Gastronomía','3','mcdonalds'],['Mostaza','Gastronomía','3','mostaza'],['KFC','Gastronomía','3','kfc'],
    ['Swiss Medical','Salud','PB','swiss-medical'],['Vacunar','Salud','PB','vacunar'],['Santander','Servicios','PB','santander'],['Cinemark Hoyts','Entretenimiento','3','cinemark-logo-web']
  ];
  window.DOT_B = B;

  /* Cinta de logos (la de siempre) */
  var LM = {"cheeky-1": [799, 133, 0.352], "cinemark-logo-web": [763, 141, 0.319], "converse": [649, 437, 0.252], "crocs": [614, 136, 0.446], "el-mundo-del-juguete": [900, 675, 0.956], "equus": [824, 209, 0.331], "fravega": [654, 509, 0.254], "grimoldi": [670, 367, 0.132], "havanna": [709, 636, 0.393], "homecollection": [817, 547, 0.12], "isadora-1": [506, 137, 0.148], "kfc": [384, 353, 0.33], "lacardeuse": [894, 146, 0.281], "lacoste-1": [646, 113, 0.247], "levis-1": [664, 285, 0.591], "macowens": [900, 109, 0.313], "markova-1": [616, 102, 0.313], "mas-vision": [864, 182, 0.21], "mcdonalds": [813, 542, 0.267], "mostaza": [766, 474, 0.312], "motorola": [881, 212, 0.28], "neverland": [838, 480, 0.18], "oneclick": [798, 159, 0.391], "pandora-logo": [878, 196, 0.281], "paulacahen": [866, 287, 0.098], "penguin": [693, 249, 0.299], "prune": [768, 212, 0.178], "puma": [515, 404, 0.214], "samsung": [597, 107, 0.425], "santander": [695, 139, 0.236], "selu-1": [900, 320, 0.223], "simmons-1": [647, 409, 0.494], "starbucks-ok": [437, 439, 0.407], "swiss-medical": [859, 141, 0.187], "tascani": [620, 125, 0.276], "vacunar": [824, 252, 0.187], "wanama-2": [868, 145, 0.228]};
  var tiles = B.map(function (b) {
    var m = LM[b[3]]; if (!m) return '';
    var r = m[0] / m[1], area = 3700 * Math.min(1.6, Math.max(.75, Math.sqrt(.32 / m[2])));
    var h = Math.sqrt(area / r); h = Math.max(18, Math.min(56, h)); var w = h * r;
    if (w > 132) { w = 132; h = w / r; }
    var sz = ' width="' + Math.round(w) + '" height="' + Math.round(h) + '" style="width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px"';
    return '<span class="lg" title="' + b[0] + '"><img class="k" src="' + ROOT + 'img/logos-k/' + b[3] + '.webp" alt="" loading="lazy" decoding="async"' + sz + '><img class="c" src="' + ROOT + 'img/logos-c/' + b[3] + '.webp" alt="" loading="lazy" decoding="async"' + sz + '></span>';
  }).filter(Boolean);
  /* 3 carriles: se reparten las marcas y cada uno va a su ritmo */
  $$('[data-row]').forEach(function (row, k) {
    var t = tiles.filter(function (_, i) { return i % 3 === k; }).join('');
    row.innerHTML = t + t + t;
    row.style.animationDuration = [95, 115, 105][k] + 's';
  });

  /* Buscador + tarjetas por marca */
  var cats = ['Todas', 'Mujer', 'Hombre', 'Unisex', 'Niños', 'Calzado', 'Deporte', 'Tecnología', 'Belleza', 'Accesorios', 'Hogar y Deco', 'Gastronomía', 'Entretenimiento', 'Salud', 'Servicios'];
  var st = { c: 'Todas', q: '', f: 'all' };
  var fname = function (f) { return f === 'PB' ? T('Planta baja') : T('Piso') + ' ' + f; };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var chips = $('#chips'), rail = $('#rail');
  cats.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = T(c); b.setAttribute('aria-pressed', c === st.c);
    b.onclick = function () { st.c = c; st.all = false; $$('.chip', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(true); };
    chips.appendChild(b);
  });
  var fchips = $('#fchips');
  [['all', 'Todos los pisos'], ['PB', 'Planta baja'], ['1', 'Piso 1'], ['2', 'Piso 2'], ['3', 'Piso 3']].forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fchip'; b.setAttribute('aria-pressed', f[0] === st.f);
    b.textContent = f[0] === 'all' ? T('Todos los pisos') : f[0] === 'PB' ? T('Planta baja') : T('Piso') + ' ' + f[0];
    b.onclick = function () { st.f = f[0]; st.all = false; $$('.fchip', fchips).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(true); };
    fchips.appendChild(b);
  });
  function render(anim) {
    var q = norm(st.q.trim());
    var list = B.filter(function (b) { return (st.c === 'Todas' || b[1] === st.c) && (st.f === 'all' || b[2] === st.f) && (!q || FUZZY(b[0], st.q)); });
    var lim = mobile.matches ? 8 : 12, more = !st.all && list.length > lim;
    var shown = more ? list.slice(0, lim) : list;
    rail.innerHTML = list.length ? shown.map(function (b) {
      var m = LM[b[3]] || [300, 225, .4], r = m[0] / m[1], area = 4200 * Math.min(1.6, Math.max(.75, Math.sqrt(.32 / m[2])));
      var h = Math.max(20, Math.min(64, Math.sqrt(area / r))), w = h * r; if (w > 140) { w = 140; h = w / r; }
      var sz = ' style="width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px"';
      return '<div class="bitem"><div class="blogo"><img class="k" src="' + ROOT + 'img/logos-k/' + b[3] + '.webp" alt="' + T('Logo de') + ' ' + b[0] + '" loading="lazy" decoding="async"' + sz + '><img class="c" src="' + ROOT + 'img/logos-c/' + b[3] + '.webp" alt="" loading="lazy" decoding="async"' + sz + '></div><div class="binfo"><span class="nm">' + b[0] + '</span><span class="fl">' + fname(b[2]) + '</span></div><span class="cat">' + T(b[1]) + '</span></div>';
    }).join('') : '<p class="empty">' + T('No encontramos esa marca.') + '</p>';
    var mb = $('#bMore');
    mb.hidden = !(list.length > lim);
    mb.classList.toggle('open', !!st.all); mb.textContent = st.all ? T('Ver menos') : T('Ver todas las marcas') + ' (' + list.length + ')';
    
    if (anim && hasG && !reduce) gsap.from($$('.bitem', rail).slice(0, 12), { y: 24, opacity: 0, duration: .8, ease: 'expo.out', stagger: .03 });
  }
  $('#q').addEventListener('input', function (e) { st.q = e.target.value; st.all = false; render(false); });
  $('#bMore').onclick = function () { st.all = !st.all; render(false); if (!st.all) $('#marcas').scrollIntoView({ behavior: 'smooth' }); };
  render(false);


  /* Novedades: la tarjeta activa se agranda y el carril avanza */
  var track = $('#ntrack'), cards = $$('.ncard', track), idx = 0, n = cards.length, GAP = 20;
  function sizes() {
    var w = track.parentNode.clientWidth;
    if (mobile.matches) return { on: Math.min(w - 40, 520), off: Math.min(w - 40, 520) * 0.78 };
    return { on: Math.min(w * 0.46, 860), off: Math.max(Math.min(w * 0.16, 280), 220) };
  }
  var calm = 0, hov = -1, fine = matchMedia('(hover:hover) and (pointer:fine)');
  function layout() {
    var s = sizes();
    cards.forEach(function (c, i) { var big = i === idx || (i === hov && !mobile.matches); c.style.width = (big ? s.on : s.off) + 'px'; c.classList.toggle('on', i === idx); c.classList.toggle('past', i < idx); c.classList.toggle('hov', i === hov && i !== idx); c.setAttribute('aria-hidden', i !== idx); });
    track.style.setProperty('--on', s.on + 'px');
    track.style.transform = 'translateX(' + (-idx * (s.off + GAP)) + 'px)';
    $('#nBar').style.width = ((idx + 1) / n * 100) + '%';
    $('#nPrev').disabled = idx === 0; $('#nNext').disabled = idx === n - 1;
  }
  function go(i) { idx = Math.max(0, Math.min(n - 1, i)); hov = -1; calm = Date.now() + 1100; layout(); }
  $('#nPrev').onclick = function () { go(idx - 1); };
  $('#nNext').onclick = function () { go(idx + 1); };
  cards.forEach(function (c, i) {
    var enter = function () { if (!fine.matches || i <= idx || hov === i || Date.now() < calm) return; hov = i; layout(); };
    c.addEventListener('mouseenter', enter); c.addEventListener('mousemove', enter);
    c.addEventListener('mouseleave', function () { if (hov !== i) return; hov = -1; layout(); });
  });
  cards.forEach(function (c, i) { c.addEventListener('click', function () { if (!moved && i !== idx) go(i); }); });
  var sx0 = null, moved = false;
  track.addEventListener('pointerdown', function (e) { sx0 = e.clientX; moved = false; track.classList.add('drag'); });
  addEventListener('pointerup', function (e) {
    if (sx0 === null) return;
    var dx = e.clientX - sx0; sx0 = null; track.classList.remove('drag');
    if (Math.abs(dx) > 50) { moved = true; go(idx + (dx < 0 ? 1 : -1)); setTimeout(function () { moved = false; }, 50); }
  });
  addEventListener('keydown', function (e) {
    var r = track.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowRight') go(idx + 1); if (e.key === 'ArrowLeft') go(idx - 1);
  });
  /* Trackpad: deslizar en horizontal pasa de novedad (antes que Lenis, para que no mueva la página) */
  var wx = 0, wlock = false, wend, wlast = 0, newsSec = $('#novedades');
  addEventListener('wheel', function (e) {
    if (!newsSec.contains(e.target) || e.ctrlKey) return;
    var ax = Math.abs(e.deltaX);
    if (ax < 2 || ax <= Math.abs(e.deltaY) * 0.8) return;
    e.preventDefault(); e.stopImmediatePropagation();
    clearTimeout(wend); wend = setTimeout(function () { wlock = false; wx = 0; wlast = 0; }, 140);
    if (wlock && ax > wlast * 1.8 && ax > 12) { wlock = false; wx = 0; }
    wlast = ax;
    if (wlock) return;
    wx += e.deltaX;
    if (Math.abs(wx) > 24) { go(idx + (wx > 0 ? 1 : -1)); wx = 0; wlock = true; }
  }, { passive: false, capture: true });
  addEventListener('resize', layout);
  layout();

  /* Mapa interactivo: se carga al acercarse; en celular se activa con un toque para no trabar el scroll */
  var im = $('.imap');
  if (im) {
    var fr = $('iframe', im), tapB = $('.imgo', im);
    var load = function () { if (fr.src) return; fr.onload = function () { im.classList.add('ld'); }; fr.src = fr.dataset.src; };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px' }); io.observe(im); } else load();
    tapB.onclick = function () { load(); im.classList.add('on'); };
    addEventListener('scroll', function () { if (im.classList.contains('on')) { var r = im.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) im.classList.remove('on'); } }, { passive: true });
  }

  /* Newsletter (demo) */
  var nlf = $('#nlf');
  if (nlf) nlf.addEventListener('submit', function (e) { e.preventDefault(); nlf.hidden = true; $('#nlok').hidden = false; });

  /* Plano por piso */
  var alts = { plantabaja: 'planta baja', 'piso1-1': 'piso 1', 'piso2-1': 'piso 2', piso3: 'piso 3' };
  $$('#ftabs .chip').forEach(function (b) {
    b.onclick = function () {
      $$('#ftabs .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var img = $('#mapImg'); img.classList.add('out');
      setTimeout(function () {
        img.src = ROOT + 'img/mapa/' + b.dataset.map + '.webp';
        img.alt = T('Plano del') + ' ' + (b.dataset.map === 'plantabaja' ? T('planta baja') : alts[b.dataset.map].replace('piso', T('piso'))) + ' ' + T('con locales, servicios y gastronomía');
        img.onload = function () { img.classList.remove('out'); };
      }, 300);
    };
  });

  /* Scroll suave y animaciones (estilo Antara) */
  var lenis = null;
  if (!hasG || reduce) { document.documentElement.classList.remove('js'); startVideo(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = a.getAttribute('href'); if (t.length < 2) return;
        var el = $(t); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: t === '#inicio' ? 0 : -60 });
      });
    });
  }

  /* Hero: el título sube línea por línea, el video entra con zoom suave */
  function intro() {
    if (intro.done) return; intro.done = true;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: startVideo });
    tl.fromTo('.hero .poster', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
      .to('.hero-copy .line > span', { y: 0, duration: 1.4, stagger: .12 }, .2)
      .fromTo('[data-h]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, .7)
      .fromTo('.top .wrap > *', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06 }, .5);
    setTimeout(startVideo, 1400);
  }
  var poster = $('.hero .poster');
  var ready = [document.fonts ? document.fonts.ready : Promise.resolve(), poster.decode ? poster.decode().catch(function () {}) : Promise.resolve()];
  Promise.all(ready).then(function () { requestAnimationFrame(intro); ScrollTrigger.refresh(); });
  setTimeout(intro, 1200);
  gsap.to('.hero-copy', { yPercent: 18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#heroVideo, .hero .poster', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Títulos fuera del hero: líneas que suben */
  $$('main section:not(.hero)').forEach(function (sec) {
    var lines = $$('.line > span', sec);
    if (!lines.length) return;
    gsap.to(lines, { y: 0, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: lines[0].closest('h2') || sec, start: 'top 85%' } });
  });

  /* Bloques que aparecen */
  var groups = new Map();
  $$('[data-r], [data-s]').forEach(function (el) {
    var p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el);
  });
  groups.forEach(function (els, p) {
    var items = [];
    els.forEach(function (el) { if (el.hasAttribute('data-s')) items = items.concat([].slice.call(el.children)); else items.push(el); });
    gsap.fromTo(items, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: p, start: 'top 85%' } });
  });

  /* Armá tu plan: cada fila aparece junta; la foto se abre desde el centro como una ventana */
  $$('.cgrid').forEach(function (row) {
    var cs = $$('[data-card]', row);
    var t = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 80%' } });
    t.from(cs, { opacity: 0, duration: 1.2, ease: 'power2.out', stagger: .08 })
     .fromTo($$('.ph', row), { clipPath: 'inset(18% 22% 18% 22% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.inOut', stagger: .08, clearProps: 'clipPath' }, 0)
     .from($$('.ph .zm', row), { scale: 1.35, duration: 2, ease: 'expo.out', stagger: .08 }, .2)
     .from($$('.num, h3, .foot', row), { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .05 }, .45);
    cs.forEach(function (c) {
      var img = $('.ph img', c);
      if (img) gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* Novedades: cada tarjeta entra de a una */
  gsap.from('#ntrack .ncard', { x: 120, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '#ntrack', start: 'top 85%' } });
  gsap.from('.nprog', { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.nprog', start: 'top 95%' } });

  /* Cinta de logos: aparece suave */
  gsap.from('.mwrap', { opacity: 0, y: 30, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.mwrap', start: 'top 90%' } });

  /* Grupos que nacen de a uno (servicios, historia, footer) */


  /* Marcas: tarjetas en cascada */
  gsap.from('#rail .bitem', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '#rail', start: 'top 88%' } });

  /* Servicios: la foto se revela */
  $$('.scard .ph img').forEach(function (img) {
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.closest('.scard'), start: 'top bottom', end: 'bottom 40%', scrub: true } });
  });

  /* Números que cuentan */
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, o = { v: end - 40 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: function () { el.textContent = Math.round(o.v); } });
  });
  $$('[data-n]').forEach(function (el) {
    var end = +el.dataset.n, pre = el.dataset.pre || '', o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = pre + Math.round(o.v).toLocaleString('es-AR'); } });
  });

  /* Historia: la foto se mueve lento y el título sube */
  gsap.fromTo('.hill img', { scale: 1.08, yPercent: 4 }, { scale: 1, yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.hill', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.hill', { opacity: 0, y: 40, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.hill', start: 'top 85%' } });

  /* Footer: la marca grande sube */
  gsap.from('.fbig', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.fbig', start: 'top 95%' } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
