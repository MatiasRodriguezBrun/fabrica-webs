/* Propuesta Johnny: Armá tu plan con IA (demo), Hoy en el DOT, ficha de marca, promos con tu banco y pasaporte */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var B = window.DOTB || [];
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fname = function (f) { return f === 'PB' ? 'Planta baja' : 'Piso ' + f; };
  var byName = {}; B.forEach(function (b) { byName[norm(b[0])] = b; });
  var MAPVX = 'https://dotbairesshopping.qr.mapvx.com/es/?placeid=-P-KK9s6CYbWnLOmLlF3';
  var GDIR = 'https://www.google.com/maps/dir/?api=1&destination=DOT+Baires+Shopping,+Vedia+3626,+CABA';

  /* Hora de Buenos Aires */
  function baNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.find(function (x) { return x.type === t; }) || {}).value; };
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    return { y: +g('year'), m: +g('month'), d: +g('day'), h: +g('hour') % 24, min: +g('minute'), wd: wd };
  }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* Promos bancarias (de las piezas reales) */
  var bkEls = {}; $$('.bkc').forEach(function (c) { bkEls[c.getAttribute('data-big').replace(/^.*\/|\.webp$/g, '')] = c; });
  function promosFor(t) {
    var out = [], ymd = t.y * 10000 + t.m * 100 + t.d;
    if (t.wd === 0 || t.wd === 1) out.push(['amex', 'American Express', '20% off']);
    if (t.wd === 3) out.push(['santander', 'Santander', 'hasta 25% de ahorro']);
    if (t.wd === 4 && ymd <= 20261231) out.push(['bna', 'Banco Nación', '20% de ahorro']);
    if (t.wd === 4 && ymd <= 20261210) out.push(['macro', 'Macro', '20% de ahorro']);
    return out;
  }
  function storesOf(k) { var c = bkEls[k]; if (!c) return []; var st = $('.stores', c); return st ? st.textContent.split(',').map(function (x) { return norm(x.replace('Ben Simon', 'Bensimon')); }) : []; }
  var NOEL = { slots: [[12, 0, 13, 30], [14, 30, 16, 30], [17, 0, 19, 0], [19, 30, 21, 0]], last: [[15, 0, 17, 0], [17, 30, 19, 0], [19, 30, 21, 0], [22, 0, 24, 0]] };
  function noelNext(t) {
    if (t.m !== 12 || t.d < 8 || t.d > 23) return null;
    var sl = t.d === 23 ? NOEL.last : NOEL.slots, now = t.h * 60 + t.min;
    for (var i = 0; i < sl.length; i++) { if (sl[i][2] * 60 + sl[i][3] > now) return sl[i]; }
    return null;
  }
  var hh = function (h, m) { return (h % 24) + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' hs'; };

  /* ---------- Hoy en el DOT ---------- */
  var hoy = $('#hoy');
  if (hoy) {
    var t = baNow(), it = [];
    var open = t.h >= 10 && t.h < 22;
    it.push('<span class="hy-d"><b>Hoy</b> ' + DIAS[t.wd] + ' ' + t.d + '</span>');
    it.push('<a href="#visita" class="hy-i"><i class="hy-dot' + (open ? ' on' : '') + '"></i>' + (open ? 'Abierto hasta las 22 hs' : (t.h < 10 ? 'Abre a las 10 hs' : 'Mañana abre a las 10 hs')) + '</a>');
    promosFor(t).forEach(function (p) { it.push('<button type="button" class="hy-i" data-bk="' + p[0] + '">' + p[1] + ': ' + p[2] + '</button>'); });
    var nx = noelNext(t);
    if (nx) it.push('<button type="button" class="hy-i" data-nov="papa-noel">Papá Noel: próximo turno ' + hh(nx[0], nx[1]) + '</button>');
    it.push('<span class="hy-i hy-w" id="hyW" hidden></span>');
    hoy.innerHTML = it.join('');
    hoy.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bk]'), n = e.target.closest('[data-nov]');
      if (b && bkEls[b.dataset.bk] && window.dotOpenDet) window.dotOpenDet(bkEls[b.dataset.bk]);
      if (n) { var c = $('.ncard[data-big*="' + n.dataset.nov + '"]'); if (c && window.dotOpenDet) window.dotOpenDet(c); }
    });
    /* Clima para la Terraza (Open-Meteo, sin clave) */
    try {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=-34.5466&longitude=-58.4884&current=temperature_2m,weather_code&timezone=America%2FArgentina%2FBuenos_Aires')
        .then(function (r) { return r.json(); }).then(function (d) {
          var c = d && d.current; if (!c) return;
          var w = c.weather_code, txt = w === 0 ? 'despejado' : w <= 2 ? 'algo nublado' : w <= 3 ? 'nublado' : w <= 48 ? 'con niebla' : w <= 67 || (w >= 80 && w <= 82) ? 'con lluvia' : w >= 95 ? 'con tormenta' : 'nublado';
          var el = $('#hyW'); el.textContent = 'Terraza: ' + Math.round(c.temperature_2m) + '° y ' + txt; el.hidden = false;
        }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- Modal genérico (plan y marca) ---------- */
  var pm = $('#pmodal'), pin = $('#pm-in'), lastF = null;
  function openPM(html, cls) {
    lastF = document.activeElement;
    pin.innerHTML = html; pm.className = 'pmodal ' + (cls || '');
    pm.hidden = false; void pm.offsetWidth; pm.classList.add('open');
    if (window.dotLenis) window.dotLenis.stop(); document.documentElement.style.overflow = 'hidden';
    $('.pm-box', pm).scrollTop = 0; $('.pm-x', pm).focus();
  }
  function closePM() {
    pm.classList.remove('open'); if (window.dotLenis) window.dotLenis.start(); document.documentElement.style.overflow = '';
    setTimeout(function () { pm.hidden = true; }, 600); if (lastF && lastF.focus) lastF.focus();
  }
  $$('[data-pclose]', pm).forEach(function (b) { b.addEventListener('click', closePM); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pm.hidden) closePM(); });
  var ARW = '<span class="ar" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M8 7h9v9"/></svg></span>';

  /* ---------- Ficha de marca ---------- */
  var SHOP = {
    adidas: 'https://www.adidas.com.ar', zara: 'https://www.zara.com/ar/', levis: 'https://www.levi.com.ar', puma: 'https://ar.puma.com',
    newbalance: 'https://www.newbalance.com.ar', vans: 'https://www.vans.com.ar', converse: 'https://www.converse.com.ar', skechers: 'https://www.skechers.com.ar',
    samsung: 'https://www.samsung.com/ar/', starbucks: 'https://www.starbucks.com.ar', burgerking: 'https://www.burgerking.com.ar', mcdonalds: 'https://www.mcdonalds.com.ar',
    natura: 'https://www.natura.com.ar', grimoldi: 'https://www.grimoldi.com', fravega: 'https://www.fravega.com', farmacity: 'https://www.farmacity.com', havanna: 'https://www.havanna.com.ar'
  };
  var MAPI = { PB: 'plantabaja', '1': 'piso1-1', '2': 'piso2-1', '3': 'piso3' };
  function brandCard(b) {
    var key = norm(b[0]), t = baNow(), prom = [];
    ['bna', 'santander', 'amex', 'macro'].forEach(function (k) {
      if (storesOf(k).indexOf(key) > -1) { var c = bkEls[k]; prom.push('<button type="button" class="bc-pr" data-bk="' + k + '"><b>' + esc($('h3', c).textContent) + '</b><span>' + esc($('.when', c).textContent) + ' · ' + esc($('.in p', c).textContent) + '</span></button>'); }
    });
    var shop = SHOP[key];
    return '<div class="bc">' +
      '<div class="bc-h"><div class="bc-logo"><img src="' + ROOT + 'img/logos-c/' + b[3] + '.webp" alt="Logo de ' + esc(b[0]) + '"></div>' +
      '<div><h3 id="pm-t">' + esc(b[0]) + '</h3><p class="bc-meta"><span>' + esc(b[1]) + '</span><span>' + fname(b[2]) + '</span></p></div></div>' +
      '<figure class="bc-map"><img src="' + ROOT + 'img/mapa/' + MAPI[b[2]] + '.webp" alt="Plano del ' + fname(b[2]).toLowerCase() + '"><figcaption>' + esc(b[0]) + ' está en el ' + fname(b[2]).toLowerCase() + '. En el mapa interactivo te marca el camino hasta la puerta.</figcaption></figure>' +
      (prom.length ? '<div class="bc-prs"><h4>Promos vigentes en ' + esc(b[0]) + '</h4>' + prom.join('') + '</div>' : '') +
      '<div class="bc-act"><a class="btn" href="' + MAPVX + '" target="_blank" rel="noopener">Cómo llegar al local' + ARW + '</a>' +
      (shop ? '<a class="btn dark" href="' + shop + '" target="_blank" rel="noopener">Tienda online' + ARW + '</a>' : '') + '</div>' +
      '</div>';
  }
  var rail = $('#rail');
  if (rail) {
    var openBrand = function (it) {
      var nm = $('.nm', it); if (!nm) return; var b = byName[norm(nm.textContent)]; if (!b) return;
      openPM(brandCard(b), 'pm-brand');
    };
    rail.addEventListener('click', function (e) { var it = e.target.closest('.bitem'); if (it) openBrand(it); });
    rail.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var it = e.target.closest('.bitem'); if (it) { e.preventDefault(); openBrand(it); } });
    var mark = function () { $$('.bitem', rail).forEach(function (x) { if (!x.hasAttribute('tabindex')) { x.tabIndex = 0; x.setAttribute('role', 'button'); } }); };
    new MutationObserver(mark).observe(rail, { childList: true }); mark();
  }
  pm.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bk]'); if (!b) return;
    closePM(); setTimeout(function () { if (window.dotOpenDet) window.dotOpenDet(bkEls[b.dataset.bk]); }, 450);
  });

  /* ---------- Promos con tu banco ---------- */
  $$('.bkc').forEach(function (c) {
    c.addEventListener('click', function () { if (window.dotOpenDet) window.dotOpenDet(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (window.dotOpenDet) window.dotOpenDet(c); } });
  });

  /* ---------- Pasaporte DOT ---------- */
  var sellos = $$('.sello'), pst = $('#pasaSt');
  sellos.forEach(function (s) {
    s.addEventListener('click', function () {
      var on = s.getAttribute('aria-pressed') !== 'true'; s.setAttribute('aria-pressed', on);
      var n = sellos.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).length;
      pst.textContent = n >= 3 ? '¡Listo! Ganaste un ¡appa! GIFT.' : n ? n + ' de 3 sellos' : 'Tocá los sellos para probarlo.';
      pst.classList.toggle('ok', n >= 3);
    });
  });

  /* ---------- Armá tu plan (demo: reglas con datos reales; en producción, un modelo de IA con los mismos datos) ---------- */
  var pick = function (names) { return names.map(function (n) { return byName[norm(n)]; }).filter(Boolean); };
  function interpret(q) {
    var raw = ' ' + q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ';
    var has = function (re) { return re.test(raw); };
    var o = { who: 'solo', when: null, want: {} };
    if (has(/chic|nen|hij|famil|nino|peque|bebe/)) o.who = 'chicos';
    else if (has(/pareja|novi|cita|aniversario|mi mujer|mi marido|esposa|esposo/)) o.who = 'pareja';
    else if (has(/amig|grupo|junta|pibes|chicas/)) o.who = 'amigos';
    if (has(/manana(?! a la)|temprano|desayun/)) o.when = 10;
    if (has(/mediodia|almuerz|almorz/)) o.when = 12;
    if (has(/tarde|merienda/)) o.when = 15;
    if (has(/noche|cena|cenar/)) o.when = 19;
    if (has(/cine|peli/)) o.want.cine = 1;
    if (has(/bowling|ronda|jugar|juego/)) o.want.ronda = 1;
    if (has(/regalo|navidad|reyes|cumple/)) o.want.regalo = 1;
    if (has(/zapatill|deport|correr|gym/)) o.want.deporte = 1;
    if (has(/ropa|vestir|jean|remera|outfit/)) o.want.ropa = 1;
    if (has(/belleza|maquill|perfum|skin/)) o.want.belleza = 1;
    if (has(/tecno|celu|auricular|notebook/)) o.want.tecno = 1;
    if (has(/comer|hambre|almorz|cena|merienda|cafe|pizza|hamburg/)) o.want.comer = 1;
    if (has(/tranqui|relaj|aire libre|terraza|sol/)) o.want.terraza = 1;
    return o;
  }
  function plan(q) {
    var t = baNow(), o = interpret(q), stops = [];
    var start = o.when != null ? o.when : (t.h >= 10 && t.h < 20 ? t.h + 1 : 11);
    if (start < 10) start = 10;
    var hr = start, add = function (dur, s) { s.t = hr; stops.push(s); hr += dur; };
    var prom = promosFor(t), promStores = {}; prom.forEach(function (p) { storesOf(p[0]).forEach(function (s) { promStores[s] = p; }); });
    var tag = function (b) { var p = promStores[norm(b[0])]; return p ? ' <em class="pp">' + p[1] + ': ' + p[2] + '</em>' : ''; };
    var list = function (arr) { return arr.slice(0, 3).map(function (b) { return '<b>' + esc(b[0]) + '</b> (' + fname(b[2]).replace('Planta baja', 'PB') + ')' + tag(b); }).join(', '); };
    /* 1. arranque */
    if (hr < 17) add(1, { ic: 'cafe', t0: 'Café para arrancar', tx: o.who === 'chicos' ? list(pick(['Havanna', 'Starbucks'])) + '. Medialunas y chocolatada antes de recorrer.' : list(pick(['Starbucks', 'Havanna', 'Cofe Plus'])) + '.' });
    /* 2. compras según lo que buscás */
    var cat = o.want.regalo ? pick(['Pandora', 'Natura', 'Miniso', 'El Mundo del Juguete', 'Yenny']) :
      o.want.deporte ? pick(['Adidas', 'New Balance', 'Puma', 'Vans', 'Skechers']) :
      o.want.tecno ? pick(['Samsung', 'Frávega', 'Motorola', 'Diggit']) :
      o.want.belleza ? pick(['Natura', 'Rouge', 'Get The Look', 'Isadora']) :
      o.who === 'chicos' ? pick(['Cheeky', 'Mimo & Co', 'El Mundo del Juguete', 'Creciendo']) :
      o.who === 'pareja' ? pick(['Lacoste', 'Levi\'s', 'Paula Cahen D’Anvers', 'Bensimon']) :
      pick(['Zara', 'Levi\'s', 'Adidas', 'Prototype']);
    cat.sort(function (a, b) { return (promStores[norm(b[0])] ? 1 : 0) - (promStores[norm(a[0])] ? 1 : 0); });
    add(2, { ic: 'compras', t0: o.want.regalo ? 'Regalos' : 'Paseo y compras', tx: list(cat) + '.' + (prom.length ? ' Hoy rinde más: ' + prom.map(function (p) { return p[1] + ' ' + p[2]; }).join(' y ') + ' en locales adheridos.' : '') });
    /* 3. Papá Noel si corresponde */
    var nx = noelNext({ y: t.y, m: t.m, d: t.d, h: Math.min(hr, 23), min: 0, wd: t.wd });
    if (o.who === 'chicos' && nx) add(1, { ic: 'regalo', t0: 'Foto con Papá Noel', tx: 'Turno de ' + hh(nx[0], nx[1]) + ' a ' + hh(nx[2], nx[3]) + '. Se ingresa escaneando con ¡appa!.' });
    /* 4. Terraza */
    if (hr < 20 || o.want.terraza) add(1, { ic: 'terraza', t0: 'La Terraza', tx: 'Aire libre, mesas al sol y el parque para perros. Ideal para frenar un rato.' });
    /* 5. diversión */
    if (o.who === 'chicos') add(2, { ic: 'cine', t0: 'A jugar', tx: list(pick(['Neverland', 'Cotton Candy Land'])) + '. O una peli en <b>Cinemark Hoyts</b> (piso 3).' });
    else if (o.want.ronda || o.who === 'amigos') add(2, { ic: 'cine', t0: 'Bowling en Ronda', tx: '11 pistas de bowling y minigolf, con barra. Ideal para ir en grupo.' });
    else if (o.want.cine || o.who === 'pareja') add(2, { ic: 'cine', t0: 'Cine', tx: '<b>Cinemark Hoyts</b>, 10 salas en el piso 3.' });
    /* 6. comer */
    var food = o.who === 'chicos' ? pick(['McDonald\'s', 'Mostaza', 'Burger King']) : o.who === 'pareja' ? pick(['Wine Up', 'Tucson', 'Distrito Bs As']) : o.who === 'amigos' ? pick(['Pizza Alla Pala', 'Milanga & Co', 'Distrito Bs As']) : pick(['Green Eat', 'Tostado', 'Pizza Alla Pala']);
    var late = hr >= 19;
    add(1, { ic: 'cena', t0: late ? 'Para cerrar, a comer' : 'A comer', tx: list(food) + '.' + (late ? ' La gastronomía abre hasta las ' + (t.wd >= 5 || t.wd === 0 ? '00' : '23') + ' hs.' : '') });
    var who = { chicos: 'una salida con chicos', pareja: 'una salida en pareja', amigos: 'un plan con amigos', solo: 'tu visita' }[o.who];
    return { stops: stops, intro: 'Armé ' + who + ' desde las ' + hh(start) + ', con lo que hay hoy en el DOT.', o: o };
  }
  var IC = { cafe: 'cafe', compras: 'compras', terraza: 'terraza', cine: 'cine', cena: 'cena', regalo: 'compras' };
  function renderPlan(q) {
    var r = plan(q);
    var head = '<div class="pl-h"><img class="pl-av" src="' + ROOT + 'img/doti-128.webp" alt="" width="128" height="76"><div><h3 id="pm-t">Tu plan en el DOT</h3><p class="pl-q">“' + esc(q) + '”</p></div></div>';
    openPM(head + '<div class="pl-think"><span></span><span></span><span></span> Armando tu plan con lo que hay hoy…</div><div class="pl-res" hidden></div>', 'pm-plan');
    setTimeout(function () {
      var box = $('.pl-res', pm); if (!box) return;
      var html = '<p class="pl-intro">' + r.intro + '</p><ol class="pl-list">' + r.stops.map(function (s, i) {
        return '<li style="--i:' + i + '"><img src="' + ROOT + 'img/plan-ic/' + IC[s.ic] + '.webp" alt="" width="520" height="520"><div><span class="pl-t">' + hh(s.t) + '</span><b>' + s.t0 + '</b><p>' + s.tx + '</p></div></li>';
      }).join('') + '</ol>' +
        '<p class="pl-tip">Con ¡appa! tenés 2 horas de estacionamiento sin cargo, y este plan suma 3 sellos del Pasaporte DOT.</p>' +
        '<div class="pl-act"><a class="btn" id="plWa" target="_blank" rel="noopener">Mandalo por WhatsApp' + ARW + '</a><button class="btn dark" type="button" id="plCal">Agendalo' + ARW + '</button><a class="pl-lnk" href="' + GDIR + '" target="_blank" rel="noopener">Cómo llegar</a><button class="pl-lnk" type="button" id="plAgain">Cambiar el plan</button></div>';
      $('.pl-think', pm).remove(); box.innerHTML = html; box.hidden = false;
      var txt = 'Mi plan en el DOT Baires Shopping (Vedia 3626):\n' + r.stops.map(function (s) { return hh(s.t) + ' · ' + s.t0 + ': ' + s.tx.replace(/<[^>]+>/g, ''); }).join('\n');
      $('#plWa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
      $('#plCal').onclick = function () {
        var t = baNow(), pad = function (x) { return (x < 10 ? '0' : '') + x; };
        var d = '' + t.y + pad(t.m) + pad(t.d), s0 = r.stops[0].t, s1 = Math.min(r.stops[r.stops.length - 1].t + 1, 23);
        var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DOT//Plan//ES', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@dot', 'DTSTAMP:' + d + 'T000000', 'DTSTART;TZID=America/Argentina/Buenos_Aires:' + d + 'T' + pad(s0) + '0000', 'DTEND;TZID=America/Argentina/Buenos_Aires:' + d + 'T' + pad(s1) + '0000', 'SUMMARY:Plan en el DOT', 'LOCATION:DOT Baires Shopping\\, Vedia 3626\\, CABA', 'DESCRIPTION:' + txt.replace(/\n/g, '\\n').replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'plan-dot.ics'; document.body.appendChild(a); a.click(); a.remove();
      };
      $('#plAgain').onclick = function () { closePM(); setTimeout(function () { var i = $('#hpq'); if (i) { (window.dotLenis ? window.dotLenis.scrollTo(0) : scrollTo(0, 0)); i.focus(); i.select(); } }, 500); };
    }, 1300);
  }
  var f = $('#hplan');
  if (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var q = $('#hpq').value.trim() || 'Un plan para hoy'; renderPlan(q); });
    $$('.hp-chips button').forEach(function (b) { b.addEventListener('click', function () { $('#hpq').value = b.dataset.q; renderPlan(b.dataset.q); }); });
  }
  /* El "Armá tu plan" del menú lleva al planificador del hero si estás arriba, si no a la sección */
})();
