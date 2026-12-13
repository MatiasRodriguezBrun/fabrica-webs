/* DOT 3.0 · Un día en el DOT */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var B = window.DOT_B || [];
  var mobile = matchMedia('(max-width:760px)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  var key = function (s) { return norm(s).replace(/ /g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var byKey = {}; B.forEach(function (b) { byKey[key(b[0])] = b; });
  var brand = function (n) { return byKey[key(n)]; };
  var floor = function (f) { return f === 'PB' ? 'Planta baja' : 'Piso ' + f; };
  var GDIR = 'https://www.google.com/maps/dir/?api=1&destination=DOT+Baires+Shopping,+Vedia+3626,+CABA';
  var APPA = 'https://www.weareappa.com/';

  /* ---------- Datos reales (piezas del DOT) ---------- */
  var BANKS = [
    { k: 'bna', n: 'Banco Nación', days: [4], until: 20261231, when: 'Jueves hasta el 31 de diciembre', t: '20% de ahorro y hasta 9 cuotas sin interés pagando con BNA+.', stores: '47 Street, Bensimon, Bowen, Creciendo, Devré, Enzo, Equus, Justa Osadía, La Martina, Lázaro, Macowens, Penguin, Paula Cahen D’Anvers, Prototype, Rever Pass, Sweet, Ver, XL' },
    { k: 'santander', n: 'Santander', days: [3], until: 99999999, when: 'Todos los miércoles', t: 'Hasta 25% de ahorro y hasta 6 cuotas sin interés pagando con la app Santander.', stores: '47 Street, Bensimon, Bolivia, Caseland, Devré, Equus, Grid, Home Collection, Justa Osadía, Kevingston, La Cardeuse, La Martina, Lázaro, Levi’s, Lidherma, Macowens, Mimo & Co, Natura, New Era, Paula Cahen D’Anvers, Penguin, Plaza Música, Portsaid, Prototype, Rever Pass, Rochas, Samsonite, Santa Bohemia, Shibinda, Sweet, Tascani, Ver, XL' },
    { k: 'amex', n: 'American Express', days: [0, 1], until: 99999999, when: 'Domingos y lunes', t: '20% off en el acto y 3 o 6 cuotas sin interés.', stores: 'Bolivia, Bowen, Devré, Enzo, Equus, Giesso, Grimoldi, Home Collection, Justa Osadía, La Martina, Lucky Brand, Macowens, Portsaid, Prototype, Rever Pass, Rochas, Samsonite, Santa Bohemia, Top White, Vans, Wanama' },
    { k: 'macro', n: 'Macro', days: [4], until: 20261210, when: 'Jueves hasta el 10 de diciembre', t: '20% de ahorro y hasta 6 cuotas sin interés.', stores: 'Animal, Bensimon, Bowen, Creciendo, Devré, El Mundo del Juguete, Key Biscayne, Lázaro, Lucky Brand, Macowens, New Balance, Portsaid, Prototype, Rochas, Santa Bohemia, Selú, Sweet, Tascani, Ver, XL' }
  ];
  BANKS.forEach(function (b) { b.set = b.stores.split(',').map(function (s) { return key(s); }); });
  var NEWS = [
    { img: 'extra-magia', t: '¡Tus compras tienen extra magia!', when: 'Del 9 al 11 de diciembre', d: 'Cargá en ¡appa! una factura desde $180.000 y te llevás un ¡appa! GIFT de hasta $50.000.', from: 20261209, to: 20261211 },
    { img: 'papa-noel', t: 'Sacate tu foto con Papá Noel', when: 'Del 8 al 23 de diciembre', d: 'Varios turnos por día. Ingresá escaneando con ¡appa!.', from: 20261208, to: 20261223 },
    { img: 'pasito', t: 'Tus pasitos valen doble', when: 'Del 19 de noviembre al 19 de enero', d: 'Caminá el DOT con Pasito en ¡appa! y tus pasos suman el doble.', from: 20261119, to: 20270119 }
  ];

  /* ---------- Hora de Buenos Aires ---------- */
  function now() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.find(function (x) { return x.type === t; }) || {}).value; };
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    var t = { y: +g('year'), m: +g('month'), d: +g('day'), h: +g('hour') % 24, min: +g('minute'), wd: wd };
    t.ymd = t.y * 10000 + t.m * 100 + t.d; return t;
  }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function status(t) {
    var weekend = t.wd === 5 || t.wd === 6 || t.wd === 0, gEnd = weekend ? 24 : 23;
    if (t.h >= 10 && t.h < 22) return { open: true, s: 'Abierto hasta las 22 hs', l: 'Los locales cierran a las 22 hs y la gastronomía a las ' + (gEnd === 24 ? '00' : '23') + ' hs.' };
    if (t.h >= 22 && t.h < gEnd) return { open: true, s: 'Gastronomía hasta las ' + (gEnd === 24 ? '00' : '23') + ' hs', l: 'Los locales ya cerraron. La gastronomía sigue abierta hasta las ' + (gEnd === 24 ? '00' : '23') + ' hs.' };
    return { open: false, s: t.h < 10 ? 'Abre a las 10 hs' : 'Mañana abre a las 10 hs', l: 'Ahora está cerrado. Abre ' + (t.h < 10 ? 'hoy' : 'mañana') + ' a las 10 hs.' };
  }
  function todayBanks(t) { return BANKS.filter(function (b) { return b.days.indexOf(t.wd) > -1 && t.ymd <= b.until; }); }
  var T0 = now(), ST = status(T0);
  $('#clkS').textContent = 'Ahora: ' + ST.s.charAt(0).toLowerCase() + ST.s.slice(1);

  /* ---------- Capítulos ---------- */
  var CH = [
    { id: 'desayunar', v: 'Desayunar', h: 10, ph: 'plan-cafe', ic: 'cafe', t: 'Café con medialunas para arrancar. Starbucks y Tostado en planta baja, Havanna y Cofe Plus en el piso 2.', b: ['Starbucks', 'Havanna', 'Brioche Dorée', 'Cofe Plus', 'Tostado', 'Tucson'], st: ['cafe'], plan: 'Desayuno', pt: 'Starbucks, Havanna o Brioche Dorée' },
    { id: 'comprar', v: 'Comprar', h: 12, ph: 'plan-compras', ic: 'compras', t: 'Unas 150 marcas en cuatro pisos: moda, deporte, tecnología, belleza y hogar.', b: ['Zara', 'Adidas', 'Levi\'s', 'Lacoste', 'New Balance', 'Samsung', 'Pandora', 'Vans', 'Puma', 'Natura', 'Paula Cahen D’Anvers', 'Frávega'], st: ['compras'], plan: 'Paseo y compras', pt: 'Cuatro pisos de marcas' },
    { id: 'descansar', v: 'Descansar', h: 15, ph: 'plan-terraza', ic: 'terraza', t: 'La Terraza: aire libre, mesas al sol y parque para perros. Para frenar un rato entre compras.', b: [], st: ['terraza', 'cafe'], tx: ['Aire libre', 'Pet friendly', 'Al sol'], plan: 'La Terraza', pt: 'Aire libre y mesas al sol' },
    { id: 'jugar', v: 'Jugar', h: 18, ph: 'plan-ronda', ic: 'cine', t: 'Ronda tiene 11 pistas de bowling y minigolf. Cinemark Hoyts tiene 10 salas en el piso 3.', b: ['Cinemark Hoyts', 'Neverland', 'Cotton Candy Land', 'Game Club', 'Yenny'], st: ['cine'], tx: ['Ronda', 'Bowling', 'Minigolf'], dark: true, plan: 'Bowling o cine', pt: 'Ronda o Cinemark Hoyts, piso 3' },
    { id: 'cenar', v: 'Cenar', h: 21, ph: 'plan-cena', ic: 'cena', t: 'Patio de comidas en el piso 3 y restaurantes en planta baja. Abierto hasta las 23 hs, y hasta las 00 hs de viernes a domingo.', b: ['McDonald\'s', 'Burger King', 'KFC', 'Mostaza', 'Pizza Alla Pala', 'Wine Up', 'Milanga & Co', 'Distrito Bs As', 'Green Eat'], st: ['cena'], dark: true, plan: 'Cena', pt: 'Patio de comidas o restaurantes' }
  ];
  /* lugares alrededor del centro (en fracción del ancho y alto de pantalla) y profundidad */
  var SLOTS_D = [[-.34, -.27, 0], [.33, -.29, 1], [-.39, .05, 1], [.4, .02, 0], [-.3, .3, 2], [.31, .28, 2], [-.16, -.4, 2], [.17, -.41, 0], [-.44, -.17, 2], [.45, -.13, 2], [-.43, .24, 0], [.44, .22, 1], [-.21, .42, 1], [.22, .42, 0]];
  var SLOTS_M = [[-.3, -.34, 0], [.3, -.31, 1], [-.36, -.08, 2], [.36, -.04, 0], [-.33, .12, 1], [.34, .14, 2], [0, -.43, 2]];
  var wrap = $('#chapters');
  CH.forEach(function (c, ci) {
    var items = [];
    c.st.forEach(function (s) { items.push({ st: s }); });
    (c.tx || []).forEach(function (s) { items.push({ tx: s }); });
    c.b.forEach(function (n) { var bb = brand(n); if (bb) items.push({ b: bb }); });
    var sec = document.createElement('section');
    sec.className = 'ch' + (c.dark ? ' dark-txt' : ''); sec.id = c.id; sec.setAttribute('aria-labelledby', 'h-' + c.id);
    var html = '<div class="c-stage"><div class="c-photo"><img src="img/' + c.ph + '.webp" srcset="img/' + c.ph + '-m.webp 800w, img/' + c.ph + '.webp 1536w" sizes="(max-width:760px) 74vw, 42vw" alt="" loading="lazy"></div>' +
      '<div class="c-verb"><h2 id="h-' + c.id + '"><span class="ln"><span>' + c.v + '</span></span></h2></div><div class="c-logos">';
    items.forEach(function (it, i) {
      if (it.st) html += '<div class="lg st" data-i="' + i + '"><div class="px"><div class="in"><img src="img/plan-ic/' + it.st + '.webp" alt="" width="520" height="520" loading="lazy"></div></div></div>';
      else if (it.tx) html += '<div class="lg tx" data-i="' + i + '"><div class="px"><div class="in">' + esc(it.tx) + '</div></div></div>';
      else html += '<div class="lg" data-i="' + i + '" role="button" tabindex="0" data-b="' + esc(it.b[0]) + '" aria-label="' + esc(it.b[0]) + ', ' + floor(it.b[2]) + '"><div class="px"><div class="in"><img src="img/logos-c/' + it.b[3] + '.webp" alt="" loading="lazy"><small>' + floor(it.b[2]) + '</small></div></div></div>';
    });
    html += '</div><div class="c-foot"><span class="c-hr">' + c.h + ' hs</span><p class="c-txt">' + c.t + '</p><button class="want" type="button" data-ch="' + c.id + '" aria-pressed="false"><span class="ck" aria-hidden="true"></span>Lo quiero en mi plan</button></div></div>';
    sec.innerHTML = html; wrap.appendChild(sec);
  });

  /* ---------- Mi plan ---------- */
  var plan = {};
  try { plan = JSON.parse(localStorage.getItem('dotplan') || '{}'); } catch (e) {}
  var pbDots = $('#pbDots');
  pbDots.innerHTML = CH.map(function (c) { return '<i data-ch="' + c.id + '"><img src="img/plan-ic/' + c.ic + '.webp" alt=""></i>'; }).join('');
  function paintPlan() {
    var n = 0;
    CH.forEach(function (c) {
      var on = !!plan[c.id]; if (on) n++;
      var w = $('.want[data-ch="' + c.id + '"]'); if (w) { w.setAttribute('aria-pressed', on); w.lastChild.textContent = on ? 'En tu plan' : 'Lo quiero en mi plan'; }
      $('i[data-ch="' + c.id + '"]', pbDots).classList.toggle('on', on);
    });
    $('#pbN').textContent = n ? (n === 1 ? '1 parada' : n + ' paradas') + ' · Ver' : 'Elegí qué hacer';
    try { localStorage.setItem('dotplan', JSON.stringify(plan)); } catch (e) {}
    renderPlan();
  }
  $$('.want').forEach(function (b) {
    b.addEventListener('click', function () {
      plan[b.dataset.ch] = !plan[b.dataset.ch]; paintPlan();
      if (plan[b.dataset.ch] && window.gsap) { var d = $('i[data-ch="' + b.dataset.ch + '"]', pbDots); gsap.fromTo(d, { scale: 1.6 }, { scale: 1.12, duration: .9, ease: 'elastic.out(1,.5)' }); }
    });
  });
  function renderPlan() {
    var chosen = CH.filter(function (c) { return plan[c.id]; }), dflt = !chosen.length;
    var list = dflt ? CH : chosen, t = now(), banks = todayBanks(t);
    var html = (dflt ? '<p class="pl-empty">Todavía no elegiste nada. Te dejamos un día completo, o volvé a subir y tocá "Lo quiero" en lo que te guste.</p>' : '') +
      '<ol class="pl-list">' + list.map(function (c) { return '<li><img src="img/plan-ic/' + c.ic + '.webp" alt=""><div><span class="t">' + c.h + ' hs</span><b>' + c.plan + '</b><p>' + c.pt + '</p></div></li>'; }).join('') + '</ol>' +
      (banks.length ? '<p class="pl-empty">Hoy rinde más: ' + banks.map(function (b) { return b.n; }).join(' y ') + ' en locales adheridos.</p>' : '') +
      '<div class="pl-act"><a class="btn" id="plWa" target="_blank" rel="noopener">Mandalo por WhatsApp<span aria-hidden="true">↗</span></a><button class="btn dark" type="button" id="plCal">Agendalo</button><a class="lnk" href="' + GDIR + '" target="_blank" rel="noopener">Cómo llegar</a></div>';
    $('#planOut').innerHTML = html;
    var txt = 'Mi día en el DOT Baires Shopping (Vedia 3626):\n' + list.map(function (c) { return c.h + ' hs · ' + c.plan + ': ' + c.pt; }).join('\n');
    $('#plWa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    $('#plCal').onclick = function () {
      var pad = function (x) { return (x < 10 ? '0' : '') + x; }, d = '' + t.y + pad(t.m) + pad(t.d);
      var s0 = list[0].h, s1 = Math.min(list[list.length - 1].h + 2, 23);
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DOT//Plan//ES', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@dot', 'DTSTAMP:' + d + 'T000000', 'DTSTART;TZID=America/Argentina/Buenos_Aires:' + d + 'T' + pad(s0) + '0000', 'DTEND;TZID=America/Argentina/Buenos_Aires:' + d + 'T' + pad(s1) + '0000', 'SUMMARY:Mi día en el DOT', 'LOCATION:DOT Baires Shopping\\, Vedia 3626\\, CABA', 'DESCRIPTION:' + txt.replace(/\n/g, '\\n').replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'mi-dia-en-el-dot.ics'; document.body.appendChild(a); a.click(); a.remove();
    };
  }
  paintPlan();

  /* ---------- Preguntale al DOT ---------- */
  var ask = $('#ask'), out = $('#askOut'), q = $('#askQ'), lastF;
  function openAsk(text) {
    lastF = document.activeElement; ask.hidden = false; void ask.offsetWidth; ask.classList.add('open');
    if (lenis) lenis.stop(); document.documentElement.style.overflow = 'hidden';
    q.value = text || ''; if (text) answer(text); else out.innerHTML = '';
    setTimeout(function () { q.focus(); }, 60);
  }
  function closeAsk() { ask.classList.remove('open'); if (lenis) lenis.start(); document.documentElement.style.overflow = ''; setTimeout(function () { ask.hidden = true; }, 500); if (lastF && lastF.focus) lastF.focus(); }
  $('#askOpen').addEventListener('click', function () { openAsk(); });
  $$('[data-close]', ask).forEach(function (b) { b.addEventListener('click', closeAsk); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !ask.hidden) closeAsk();
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && ask.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); openAsk(); }
  });
  $$('#askChips button').forEach(function (b) { b.addEventListener('click', function () { q.value = b.dataset.q; answer(b.dataset.q); }); });
  var tmr; q.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { if (q.value.trim().length > 1) answer(q.value); else out.innerHTML = ''; }, 220); });
  $('#askF').addEventListener('submit', function (e) { e.preventDefault(); answer(q.value); });
  function bankTags(b) { var k = key(b[0]), t = now(); return BANKS.filter(function (x) { return x.set.indexOf(k) > -1 && t.ymd <= x.until; }).map(function (x) { return '<span class="pp">' + x.n + ' · ' + x.when.split(' hasta')[0] + '</span>'; }).join(' '); }
  function row(b) { return '<div class="row"><span class="lgw"><img src="img/logos-c/' + b[3] + '.webp" alt=""></span><div><b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + ' · ' + floor(b[2]) + '</span> ' + bankTags(b) + '</div></div>'; }
  function lev(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  var RUB = [[/zapatill|calzado|zapato/, ['Calzado', 'Deporte']], [/ropa|jean|remera|vestido/, ['Mujer', 'Hombre', 'Unisex']], [/celu|tecno|notebook|auricular|tele/, ['Tecnología']], [/farmac|medic|salud|optic|anteojo/, ['Salud']], [/juguet|chic|nin|bebe/, ['Niños']], [/maquill|perfum|belleza|crema/, ['Belleza']], [/deco|hogar|colchon|sabana/, ['Hogar y Deco']], [/deport|gym|running/, ['Deporte']], [/accesor|joya|reloj|lente/, ['Accesorios']]];
  function answer(raw) {
    var n = ' ' + norm(raw) + ' ', t = now(), st = status(t), h = '';
    var has = function (re) { return re.test(n); };
    if (has(/hora|abre|abri|cierra|cerra|horario|abierto|cerrado/)) {
      h = '<h3><span class="st' + (st.open ? '' : ' off') + '"><i></i>' + st.s + '</span></h3><p>' + st.l + '</p><div class="grid"><p><b>Locales</b><br>Todos los días, de 10 a 22 hs</p><p><b>Gastronomía</b><br>Lunes a jueves de 10 a 23 hs. Viernes a domingo de 10 a 00 hs</p></div>';
    } else if (has(/comer|comida|hambre|gastro|almorz|almuerzo|cenar|cena|desayun|merienda|cafe|patio|hamburg|pizza|helado/)) {
      var g = B.filter(function (b) { return b[1] === 'Gastronomía'; });
      h = '<h3>Para comer hay ' + g.length + ' opciones</h3><p>Patio de comidas en el piso 3, cafés y restaurantes en planta baja y piso 2. ' + (st.open ? 'Hoy la gastronomía abre hasta las ' + ((t.wd === 5 || t.wd === 6 || t.wd === 0) ? '00' : '23') + ' hs.' : st.l) + '</p>' + g.sort(function (a, b) { return a[2] < b[2] ? -1 : 1; }).map(row).join('');
    } else if (has(/cine|pelic|peli|hoyts|cinemark|bowling|ronda|jugar|juegos|minigolf|entreten/)) {
      h = '<h3>Sí: cine, bowling y juegos</h3><p><b>Cinemark Hoyts</b> tiene 10 salas en el piso 3. <b>Ronda</b> tiene 11 pistas de bowling y minigolf.</p>' + B.filter(function (b) { return b[1] === 'Entretenimiento'; }).map(row).join('');
    } else if (has(/promo|descuento|banco|cuota|oferta|beneficio|rebaja|reintegro/)) {
      var tb = todayBanks(t), nw = NEWS.filter(function (x) { return t.ymd >= x.from && t.ymd <= x.to; });
      h = '<h3>' + (tb.length ? 'Hoy ' + DIAS[t.wd] + ': ' + tb.map(function (b) { return b.n; }).join(' y ') : 'Promos de esta semana') + '</h3>' +
        BANKS.filter(function (b) { return t.ymd <= b.until; }).map(function (b) { return '<div class="pr"><img src="img/promos/' + b.k + '-h-m.webp" alt=""><div><b>' + b.n + '</b><br><span>' + b.when + '. ' + b.t + '</span></div></div>'; }).join('') +
        nw.map(function (x) { return '<div class="pr"><img src="img/promos/' + x.img + '-h-m.webp" alt=""><div><b>' + x.t + '</b><br><span>' + x.when + '. ' + x.d + '</span></div></div>'; }).join('') +
        '<div class="acts"><a class="btn dark" href="' + APPA + '" target="_blank" rel="noopener">Más beneficios en ¡appa!<span aria-hidden="true">↗</span></a></div>';
    } else if (has(/estacion|parking|cochera|auto |estaciono/)) {
      h = '<h3>2 horas de estacionamiento sin cargo</h3><p>Con ¡appa!: escaneás tu ticket en la app y si te pasás, abonás solo la diferencia. Válido una vez al día.</p><div class="acts"><a class="btn dark" href="' + APPA + '" target="_blank" rel="noopener">Conocé ¡appa!<span aria-hidden="true">↗</span></a></div>';
    } else if (has(/llegar|direcci|donde queda|ubicaci|colectivo|como voy|mapa/)) {
      h = '<h3>Vedia 3626, Saavedra</h3><p>A metros de la General Paz y la Panamericana.</p><div class="acts"><a class="btn" href="' + GDIR + '" target="_blank" rel="noopener">Abrir en Google Maps<span aria-hidden="true">↗</span></a></div>';
    } else {
      var words = n.replace(/ (esta|estan|tiene|tienen|hay|donde|queda|el|la|los|las|un|una|local|locales|de|del|en|dot|shopping|marca|busco|quiero) /g, ' ').trim();
      var w = key(words); var found = [];
      if (w.length > 1) {
        found = B.filter(function (b) { return key(b[0]).indexOf(w) > -1 || (w.length > 3 && w.indexOf(key(b[0])) > -1); });
        if (!found.length && w.length > 2) found = B.map(function (b) { return [lev(w, key(b[0]).slice(0, Math.max(w.length, 3))), b]; }).filter(function (x) { return x[0] <= (w.length > 5 ? 2 : 1); }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      }
      var rub = null; RUB.forEach(function (r) { if (!rub && r[0].test(n)) rub = r[1]; });
      if (found.length) h = '<h3>' + (found.length === 1 ? 'Sí, ' + esc(found[0][0]) + ' está en el DOT' : 'Encontré ' + found.length + ' marcas') + '</h3>' + found.slice(0, 8).map(row).join('') + (found.length === 1 ? '<p style="margin-top:10px">' + floor(found[0][2]) + '. ' + (st.open ? 'Hoy abre hasta las 22 hs.' : st.l) + '</p>' : '');
      else if (rub) { var rr = B.filter(function (b) { return rub.indexOf(b[1]) > -1; }); h = '<h3>' + rr.length + ' marcas para eso</h3>' + rr.slice(0, 12).map(row).join(''); }
      else h = '<h3>No lo encontré en el DOT</h3><p>Probá con el nombre de una marca, o preguntá por horarios, comida, cine, promos o estacionamiento.</p>';
    }
    out.innerHTML = '<div class="ans">' + h + '</div>';
  }
  /* tocar un logo en los capítulos responde por esa marca */
  document.addEventListener('click', function (e) { var l = e.target.closest('.lg[data-b]'); if (l) openAsk('¿Está ' + l.dataset.b + '?'); });
  document.addEventListener('keydown', function (e) { var l = e.target.closest && e.target.closest('.lg[data-b]'); if (l && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openAsk('¿Está ' + l.dataset.b + '?'); } });

  /* Cielo y reloj según la hora del relato */
  var SKY = [[10, '#79B8EA', '#DCEEF9', 0, 18, 1], [13, '#5AA7E6', '#CBE5F7', 0, 8, 1], [16, '#86AEDB', '#F5DCBD', 0, 24, 1], [18.5, '#5B5FA0', '#F4A06A', .1, 50, .9], [20.5, '#242C5E', '#86597E', .6, 78, 0], [22.5, '#0B1130', '#1E2350', 1, 90, 0]];
  var hx = function (c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; };
  var mix = function (a, b, k) { a = hx(a); b = hx(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; };
  var root = document.documentElement.style;
  function renderSky(hr) {
    var i = 0; while (i < SKY.length - 2 && hr > SKY[i + 1][0]) i++;
    var a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (hr - a[0]) / (b[0] - a[0])));
    root.setProperty('--s1', mix(a[1], b[1], k)); root.setProperty('--s2', mix(a[2], b[2], k));
    root.setProperty('--night', (a[3] + (b[3] - a[3]) * k).toFixed(3));
    root.setProperty('--sunY', (a[4] + (b[4] - a[4]) * k).toFixed(1) + '%'); root.setProperty('--sunO', (a[5] + (b[5] - a[5]) * k).toFixed(2));
    root.setProperty('--fg', hr > 17.2 ? '#fff' : '#231D1A');
    var H = Math.floor(hr), M = Math.floor((hr - H) * 60 / 5) * 5;
    $('#clk').textContent = (H % 24) + ':' + (M < 10 ? '0' : '') + M;
  }
  /* ---------- Movimiento ---------- */
  var lenis = null;
  if (!window.gsap || !window.ScrollTrigger || reduce) { renderSky(12); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var id = a.getAttribute('href'); var el = id.length > 1 && $(id); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: id === '#inicio' ? 0 : (el.classList.contains('ch') ? innerHeight * .35 : 0), duration: 1.8 }); }); });
  }
  $('#pbar').addEventListener('click', function () { var el = $('#plan'); if (lenis) lenis.scrollTo(el, { offset: innerHeight * .5, duration: 2 }); else el.scrollIntoView({ behavior: 'smooth' }); });

  var KF = [];
  function buildKF() {
    KF = [[0, 10]];
    CH.forEach(function (c) { var s = $('#' + c.id); KF.push([s.offsetTop + s.offsetHeight * .45 - innerHeight * .5, c.h]); });
    var nt = $('#plan'); KF.push([nt.offsetTop + innerHeight * .2, 22.5]);
  }
  function hourAt(y) {
    if (y <= KF[0][0]) return KF[0][1];
    for (var i = 0; i < KF.length - 1; i++) { if (y <= KF[i + 1][0]) { var k = (y - KF[i][0]) / (KF[i + 1][0] - KF[i][0]); return KF[i][1] + (KF[i + 1][1] - KF[i][1]) * k; } }
    return KF[KF.length - 1][1];
  }
  buildKF(); ScrollTrigger.addEventListener('refresh', buildKF);
  var lastH = -1;
  var onSc = function () { var y = lenis ? lenis.scroll : scrollY, hr = hourAt(y); if (Math.abs(hr - lastH) > .01) { lastH = hr; renderSky(hr); } $('#pbar').classList.toggle('on', y > innerHeight * 1.2); };
  if (lenis) lenis.on('scroll', onSc); addEventListener('scroll', onSc, { passive: true }); onSc();

  /* Hero: las letras nacen detrás del edificio y suben con el scroll */
  gsap.from('.h-word span', { yPercent: 70, duration: 2.2, ease: 'expo.out', delay: .15 });
  gsap.from('.h-fach img', { scale: 1.08, duration: 2.4, ease: 'expo.out' });
  gsap.from('.h-copy h1, .verbs a', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .06, delay: .9 });
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1.2 } })
    .to('.h-word span', { yPercent: -14, scale: 1.08, ease: 'none' }, 0)
    .to('.h-fach img', { scale: 1.12, yPercent: 6, ease: 'none' }, 0)
    .to('.h-copy', { yPercent: -30, opacity: 0, ease: 'power1.in' }, .45);

  /* Noche */
  gsap.from('.n-word span', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.night', start: 'top bottom', end: 'top top', scrub: 1.2 } });
  gsap.from('.n-card', { y: 120, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.n-card', start: 'top 92%' } });

  /* Capítulos */
  var mm = gsap.matchMedia();
  mm.add({ m: '(max-width:760px)', d: '(min-width:761px)' }, function (ctx) {
    var M = ctx.conditions.m;
    $$('.ch').forEach(function (sec) {
      var lgs = $$('.lg', sec), slots = M ? SLOTS_M : SLOTS_D;
      lgs.forEach(function (l, i) { l.style.display = i < slots.length ? '' : 'none'; });
      lgs = lgs.slice(0, slots.length);
      var W = innerWidth, H = innerHeight;
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: 1.3 } });
      tl.fromTo($('.c-photo', sec), { clipPath: 'inset(42% 38% 42% 38% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'power2.inOut', duration: .3 }, 0)
        .fromTo($('.c-photo img', sec), { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: .45 }, 0)
        .fromTo($('.c-verb .ln>span', sec), { yPercent: 105 }, { yPercent: 0, ease: 'power3.out', duration: .22 }, .08)
        .fromTo($('.c-foot', sec), { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: 'power2.out', duration: .18 }, .2);
      lgs.forEach(function (l, i) {
        var s = slots[i], d = s[2], sc = [1, .86, .72][d], w = l.classList.contains('st') ? (M ? 96 : 170) : (M ? 96 : 150), h = M ? 64 : 96;
        l.style.setProperty('--w', w + 'px'); l.style.setProperty('--h', h + 'px'); l.dataset.d = d;
        var x = s[0] * W, y = s[1] * H;
        tl.fromTo(l, { x: 0, y: 0, scale: .2, opacity: 0, rotate: 0 }, { x: x, y: y, scale: sc, opacity: 1, rotate: (i % 2 ? 1 : -1) * (3 + i % 4), ease: 'expo.out', duration: .32 }, .14 + i * .018)
          .to(l, { y: y - (30 + d * 25), ease: 'none', duration: .35 }, .5)
          .to(l, { x: x * 1.7, y: y * 1.7 - 80, opacity: 0, scale: sc * .8, ease: 'power2.in', duration: .16 }, .84 + (i % 3) * .01);
      });
      tl.to($('.c-photo', sec), { scale: .88, opacity: 0, ease: 'power2.in', duration: .14 }, .86)
        .to($('.c-verb .ln>span', sec), { yPercent: -105, ease: 'power2.in', duration: .12 }, .86)
        .to($('.c-foot', sec), { opacity: 0, y: -20, ease: 'power2.in', duration: .1 }, .88);
    });
  });

  /* Profundidad con el mouse (desktop) */
  if (fine) {
    var mx = 0, my = 0, cx = 0, cy = 0, pxs = $$('.lg .px');
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    gsap.ticker.add(function () {
      cx += (mx - cx) * .06; cy += (my - cy) * .06;
      pxs.forEach(function (p) { var d = +(p.parentNode.dataset.d || 0), f = [34, 22, 12][d]; p.style.transform = 'translate3d(' + (-cx * f).toFixed(1) + 'px,' + (-cy * f).toFixed(1) + 'px,0)'; });
    });
  }
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
