/* DOTi: asistente del DOT (demo con respuestas fijas a partir de datos reales de la web) */
(function () {
  var root = document.getElementById('doti');
  if (!root) return;
  var btn = root.querySelector('.dt-btn'), panel = root.querySelector('.dt-panel'), log = root.querySelector('.dt-log'),
      form = root.querySelector('.dt-form'), input = root.querySelector('.dt-form input'), closeB = root.querySelector('.dt-x');
  var WA = 'https://wa.me/5491136065221';
  var MAPS = 'https://www.google.com/maps/dir/?api=1&destination=DOT+Baires+Shopping,+Vedia+3626,+CABA';
  var A = {
    horarios: T('dt.horarios', 'Los locales abren <b>todos los días de 10 a 22 hs</b>.<br>La gastronomía, de lunes a jueves de 10 a 23 hs, y de viernes a domingo, feriados y vísperas de 10 a 00 hs.'),
    llegar: T('dt.llegar', 'Estamos en <b>Vedia 3626, Saavedra</b>, al lado de la General Paz y en el límite con Vicente López.') + '<br><a href="' + MAPS + '" target="_blank" rel="noopener">' + T('dt.maps', 'Abrir en Google Maps →') + '</a>',
    parking: T('dt.parking', 'Escaneá tu ticket en la app <b>¡appa!</b> y estacionás <b>2 horas sin cargo</b>. Si te pasás, pagás solo la diferencia. Vale una vez por día.'),
    ronda: T('dt.ronda', '<b>Ronda</b> tiene 11 pistas de bowling, minigolf y gastronomía. El cine es <b>Cinemark Hoyts</b>, con 10 salas en el piso 3.'),
    persona: T('dt.persona', 'Te atiende el equipo del DOT por <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a> o al <b>0800-222-2299</b>.').replace('{WA}', WA),
    marca: T('dt.marca', 'Decime qué marca buscás y te digo en qué piso está.')
  };
  var CHIPS = [['horarios', 'Horarios'], ['llegar', 'Cómo llegar'], ['marca', 'Buscar una marca'], ['parking', 'Estacionamiento'], ['ronda', 'Ronda y cine'], ['persona', 'Hablar con una persona']];
  var started = false, lastFocus = null;
  var norm = function (t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ''); };
  var floor = function (f) { return f === 'PB' ? T('dt.pb', 'la planta baja') : T('dt.floor', 'el piso') + ' ' + f; };

  var MINI = '<span class="dt-mini"><img src="' + (window.ROOT || '') + 'img/doti-128.webp" alt=""></span>';
  function add(html, who, meta) {
    var m = document.createElement('div');
    m.className = 'dt-msg ' + (who || 'bot');
    m.innerHTML = html;
    var node = m;
    if (!who || who.indexOf('bot') === 0) {
      node = document.createElement('div'); node.className = 'dt-row';
      node.innerHTML = MINI; node.appendChild(m);
    }
    log.appendChild(node);
    if (meta) { var t = document.createElement('div'); t.className = 'dt-meta'; var n = new Date(); t.textContent = 'DOTi · ' + String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); log.appendChild(t); }
    requestAnimationFrame(function () { node.classList.add('in'); log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); });
    return m;
  }
  /* los temas que ya se respondieron no vuelven a aparecer como chip */
  var used = {};
  function chips() {
    log.querySelectorAll('.dt-chips').forEach(function (o) { o.remove(); });
    var left = CHIPS.filter(function (c) { return !used[c[0]]; });
    if (!left.length) return;
    var w = document.createElement('div'); w.className = 'dt-chips';
    left.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = T(c[1]);
      b.onclick = function () { ask(c[1], c[0]); };
      w.appendChild(b);
    });
    log.appendChild(w);
    requestAnimationFrame(function () { w.classList.add('in'); log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); });
  }
  function reply(html, withChips) {
    var t = add('<span class="dt-dots"><i></i><i></i><i></i></span>', 'bot typing');
    setTimeout(function () {
      t.classList.remove('typing'); t.innerHTML = html;
      log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
      if (withChips) chips();
      if (html === A.marca) input.focus();
    }, 650);
  }
  function answer(q) {
    var n = norm(q);
    var brands = window.DOT_B || [];
    var kq = SKEY(q), ws = q.split(/\s+/).filter(function (w) { return w.length > 2; });
    var hit = brands.filter(function (b) { var k = SKEY(b[0]); return k.length > 2 && (kq.indexOf(k) > -1 || (kq.length > 2 && k.indexOf(kq) === 0)); })[0]
      || brands.filter(function (b) { return ws.some(function (w) { return SKEY(w).length > 3 && FUZZY(b[0], w); }); })[0];
    if (hit) return '<b>' + hit[0] + '</b> ' + T('dt.at', 'está en') + ' ' + floor(hit[2]) + '.';
    if (/horario|hora|abre|cierra|abierto|hour|open|close|abert|fecha/.test(n)) return A.horarios;
    if (/llegar|direccion|donde|ubic|colectivo|como voy|where|address|direction|get there|chegar|endereco|onde/.test(n)) return A.llegar;
    if (/estacion|parking|auto|cochera|park|carro/.test(n)) return A.parking;
    if (/cine|ronda|bowling|boliche|minigol|pelicula|movie|filme/.test(n)) return A.ronda;
    if (/persona|humano|whatsapp|telefono|contacto|reclamo|person|human|contact|phone|pessoa/.test(n)) return A.persona;
    if (/marca|local|tienda|negocio|brand|store|shop|loja/.test(n)) return A.marca;
    return null;
  }
  function ask(label, key) {
    used[key] = 1;
    add(label, 'me');
    reply(A[key], key !== 'marca');
  }
  input.addEventListener('input', function () { form.classList.toggle('has', !!input.value.trim()); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim(); if (!q) return;
    input.value = ''; form.classList.remove('has');
    add(q.replace(/[<>&]/g, ''), 'me');
    var r = answer(q);
    CHIPS.forEach(function (c) { if (r && r === A[c[0]]) used[c[0]] = 1; });
    if (r) reply(r, false);
    else reply(T('dt.nope', 'No tengo esa respuesta todavía. Probá con una de estas opciones o escribile al equipo por <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a>.').replace('{WA}', WA), true);
  });

  function open() {
    lastFocus = document.activeElement;
    root.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); panel.removeAttribute('inert');
    if (!started) {
      started = true;
      setTimeout(function () { add(T('dt.hi', 'Hola, soy <b>DOTi</b>. Te ayudo con tu visita al DOT.'), null, true); }, 420);
      setTimeout(chips, 760);
    }
    setTimeout(function () { if (!matchMedia('(max-width:700px)').matches) input.focus({ preventScroll: true }); }, 650);
    document.documentElement.classList.toggle('dt-lock', matchMedia('(max-width:700px)').matches);
  }
  function close() {
    root.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); panel.setAttribute('inert', '');
    document.documentElement.classList.remove('dt-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  /* El botón aparece después del intro; en celular, recién al bajar del hero */
  var mob = matchMedia('(max-width:700px)');
  function vis() { root.classList.toggle('show', !mob.matches || scrollY > innerHeight * 0.5 || root.classList.contains('open')); }
  setTimeout(function () { root.classList.add('ready'); vis(); }, 1600);
  addEventListener('scroll', function () { if (root.classList.contains('ready')) vis(); }, { passive: true });
  btn.addEventListener('click', function () { root.classList.contains('open') ? close() : open(); });
  closeB.addEventListener('click', close);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('open')) close(); });
})();
