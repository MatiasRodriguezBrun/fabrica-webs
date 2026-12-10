(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mobile = matchMedia('(max-width: 860px)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = !!(window.gsap && window.ScrollTrigger);

  /* Video del hero: versión liviana en celular */
  var video = $('#heroVideo');
  function loadVideo() {
    if (reduce || video.dataset.src || video.getAttribute('src')) return; video.dataset.src = 1;
    video.preload = 'auto'; video.src = mobile.matches ? ROOT + 'img/hero-m.mp4' : ROOT + 'img/hero.mp4'; video.load();
  }
  function startVideo() {
    if (reduce || video.dataset.go) return; video.dataset.go = 1; loadVideo();
    function show() { if (video.classList.contains('on')) return; video.classList.add('on'); }
    function go() {
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(function () { requestAnimationFrame(show); });
      else video.addEventListener('timeupdate', function t() { if (video.currentTime > 0.05) { video.removeEventListener('timeupdate', t); show(); } });
      var vp = video.play && video.play(); if (vp && vp.catch) vp.catch(function () {});
    }
    if (video.readyState >= 2) go(); else video.addEventListener('canplay', go, { once: true });
  }
  startVideo();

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
  /* idiomas en modo demo: EN y PT todavía no tienen página, el selector solo se cierra */
  $$('a[hreflang][href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); setLang(false); }); });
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
    ["47 Street", "Mujer", "1", "47-street"],["Adidas", "Deporte", "1", "adidas"],["Akiabara", "Mujer", "1", "akiabara"],["Alpinestars", "Deporte", "2", "alpinestars"],
    ["Animal", "Unisex", "2", "animal"],["Atomik", "Deporte", "1", "atomik"],["Awada", "Mujer", "1", "awada"],["Ay Not Dead", "Unisex", "2", "ay-not-dead"],
    ["B+D", "Hogar y Deco", "PB", "b-d"],["Bear Atelier", "Niños", "PB", "bear-atelier"],["Beauty 24", "Belleza", "1", "beauty-24"],["Bensimon", "Hombre", "1", "bensimon"],
    ["Biferdil", "Belleza", "PB", "biferdil"],["Big Box", "Accesorios", "1", "big-box"],["Bizou", "Belleza", "1", "bizou"],["Blom Expend", "Gastronomía", "3", "blom-expend"],
    ["Boardriders", "Deporte", "2", "boardriders"],["Bolivia", "Unisex", "1", "bolivia"],["Bowen", "Hombre", "1", "bowen"],["Brioche Dorée", "Gastronomía", "1", "brioche-doree"],
    ["Burger King", "Gastronomía", "3", "burger-king"],["Caro Cuore", "Mujer", "1", "caro-cuore"],["Caseland", "Tecnología", "1", "caseland"],["Cerini", "Servicios", "2", "cerini"],
    ["Cheeky", "Niños", "1", "cheeky-1"],["Cinemark Hoyts", "Entretenimiento", "3", "cinemark-logo-web"],["City Girl", "Belleza", "2", "city-girl"],["Claro", "Servicios", "2", "claro"],
    ["Cofe Plus", "Gastronomía", "2", "cofe-plus"],["Como Quieres", "Mujer", "1", "como-quieres"],["Converse", "Unisex", "2", "converse"],["Cotton Candy Land", "Entretenimiento", "3", "cotton-candy"],
    ["Creciendo", "Niños", "2", "creciend"],["Cristóbal Colón", "Unisex", "1", "cristobal-colon"],["Crocs", "Calzado", "2", "crocs"],["Cuesta Blanca", "Mujer", "1", "cuesta-blanca"],
    ["Cuk", "Hogar y Deco", "1", "cuk"],["Definit", "Belleza", "2", "definit"],["Despegar", "Servicios", "2", "despegar"],["Devré", "Hombre", "1", "devre"],
    ["Diggit", "Tecnología", "1", "diggit"],["Distrito Bs As", "Gastronomía", "3", "distrito-bs-as"],["Drims", "Hogar y Deco", "2", "drims"],["Educando", "Niños", "1", "educando"],
    ["El Don", "Hombre", "2", "el-don"],["El Mundo del Juguete", "Niños", "2", "el-mundo-del-juguete"],["Equus", "Hombre", "1", "equus"],["Farmacity", "Salud", "PB", "farmacity"],
    ["Focu", "Accesorios", "1", "focu"],["Frávega", "Tecnología", "2", "fravega"],["Galpón de Ropa", "Unisex", "2", "galpon-de-ropa"],["Game Club", "Entretenimiento", "PB", "game-club"],
    ["Ganga Home", "Hogar y Deco", "2", "ganga-home"],["Garantía Ya", "Servicios", "1", "garantia-ya"],["Get The Look", "Belleza", "1", "get-the-look"],["Green Eat", "Gastronomía", "3", "green-eat"],
    ["Grimoldi", "Calzado", "1", "grimoldi"],["Havanna", "Gastronomía", "2", "havanna"],["Home Collection", "Hogar y Deco", "2", "homecollection"],["IEY", "Tecnología", "1", "iey"],
    ["Isadora", "Belleza", "2", "isadora-1"],["Jano’s", "Servicios", "PB", "jano-s"],["Key Biscayne", "Hombre", "1", "key-biscayne"],["KFC", "Gastronomía", "3", "kfc"],
    ["King of the Kongo", "Unisex", "2", "king-of-the-kongo"],["La Cardeuse", "Hogar y Deco", "1", "lacardeuse"],["Lacoste", "Unisex", "1", "lacoste"],["Las Pepas", "Mujer", "2", "las-pepas"],
    ["Levi's", "Unisex", "1", "levis-1"],["Lucky Brand", "Unisex", "2", "lucky-brand"],["Lázaro", "Mujer", "2", "lazaro"],["Macowens", "Hombre", "2", "macowens"],
    ["Maldini", "Gastronomía", "3", "maldini"],["Markova", "Mujer", "1", "markova"],["McDonald's", "Gastronomía", "3", "mcdonalds"],["Milanga & Co", "Gastronomía", "3", "milanga-co"],
    ["Mimo & Co", "Niños", "1", "mimo-co"],["Miniso", "Accesorios", "PB", "miniso"],["Mostaza", "Gastronomía", "3", "mostaza"],["Motorola", "Tecnología", "1", "motorola"],
    ["Movistar", "Tecnología", "1", "movistar"],["Mythic", "Accesorios", "1", "mythic"],["Más Visión", "Salud", "PB", "mas-vision"],["Natura", "Belleza", "1", "natura"],
    ["Neverland", "Entretenimiento", "3", "neverland"],["New Balance", "Deporte", "1", "new-balance"],["OneClick", "Tecnología", "1", "oneclick"],["Pandora", "Accesorios", "1", "pandora-logo"],
    ["Patagonia Flooring", "Hogar y Deco", "2", "patagonia-flooring"],["Paula Cahen D’Anvers", "Mujer", "2", "paulacahen"],["Penguin", "Hombre", "2", "penguin"],["Pizza Alla Pala", "Gastronomía", "3", "pizza-alla-pala"],
    ["Plaza Música", "Entretenimiento", "2", "plaza-musica"],["Plegaria", "Unisex", "2", "plegaria"],["Prototype", "Unisex", "2", "prototype"],["Prüne", "Mujer", "2", "prune"],
    ["Puma", "Deporte", "1", "puma"],["Rip Curl", "Deporte", "2", "rip-curl"],["Rouge", "Belleza", "1", "rouge"],["Safari", "Entretenimiento", "1", "safari"],
    ["Samsung", "Tecnología", "1", "samsung"],["Santa Bohemia", "Mujer", "1", "santa-bohemia"],["Santander", "Servicios", "PB", "santander"],["Selú", "Mujer", "1", "selu-1"],
    ["Shibinda", "Mujer", "2", "shibinda"],["Simmons", "Hogar y Deco", "2", "simmons-1"],["Skechers", "Deporte", "1", "skechers"],["Skinko", "Belleza", "2", "skinko"],
    ["Starbucks", "Gastronomía", "PB", "starbucks-ok"],["Sweet", "Mujer", "1", "sweet"],["Swiss Medical", "Salud", "PB", "swiss-medical"],["Tascani", "Hombre", "2", "tascani"],
    ["Top White", "Mujer", "2", "top-white"],["Tostado", "Gastronomía", "PB", "tostado"],["Tucson", "Gastronomía", "PB", "tucson"],["Tussy", "Unisex", "2", "tussy"],
    ["Vacunar", "Salud", "PB", "vacunar"],["Vans", "Calzado", "2", "vans"],["VDH", "Hombre", "2", "vdh"],["Victoria's Secret", "Mujer", "1", "victoria-s-secret"],
    ["Wanama", "Mujer", "1", "wanama-2"],["Wine Up", "Gastronomía", "PB", "wine-up"],["Yenny", "Entretenimiento", "3", "yenny"],["Zara", "Unisex", "1", "zara"]
  ];
  /* Primero las más conocidas; el resto, por orden alfabético */
  var TOP = ['Zara', 'Adidas', "Levi's", 'Lacoste', "Victoria's Secret", 'Samsung', 'Starbucks', 'Puma', 'New Balance', 'Vans', 'Converse', 'Skechers', "McDonald's", 'Burger King', 'Havanna', 'Cinemark Hoyts', 'Farmacity', 'Natura', 'Pandora', 'Miniso', 'Motorola', 'Frávega', 'Crocs', 'Grimoldi'];
  B.sort(function (x, y) { var a = TOP.indexOf(x[0]), b = TOP.indexOf(y[0]); a = a < 0 ? 99 : a; b = b < 0 ? 99 : b; return a - b || x[0].localeCompare(y[0], 'es'); });
  window.DOT_B = B;

  /* Cinta de logos (la de siempre) */
  var LM = {"47-street": [698, 115, 0.371], "adidas": [429, 275, 0.408], "akiabara": [661, 102, 0.407], "alpinestars": [785, 166, 0.231], "animal": [569, 170, 0.54], "atomik": [1295, 551, 0.283], "awada": [595, 146, 0.168], "ay-not-dead": [662, 165, 0.499], "b-d": [593, 178, 0.507], "bear-atelier": [1457, 278, 0.106], "beauty-24": [615, 150, 0.175], "bensimon": [723, 119, 0.183], "biferdil": [650, 139, 0.326], "big-box": [1382, 440, 0.31], "bizou": [1115, 1115, 0.927], "blom-expend": [521, 278, 0.359], "boardriders": [788, 179, 0.211], "bolivia": [616, 176, 0.322], "bowen": [900, 675, 0.066], "brioche-doree": [1376, 766, 0.55], "burger-king": [1009, 1103, 0.63], "caro-cuore": [722, 121, 0.224], "caseland": [644, 155, 0.489], "cerini": [560, 137, 0.233], "cheeky-1": [799, 133, 0.352], "cinemark-logo-web": [763, 141, 0.319], "city-girl": [1370, 200, 0.123], "claro": [562, 214, 0.269], "cofe-plus": [1437, 568, 0.232], "como-quieres": [724, 135, 0.409], "converse": [649, 437, 0.252], "cotton-candy": [1405, 884, 0.293], "creciend": [673, 227, 0.213], "cristobal-colon": [442, 377, 0.372], "crocs": [614, 136, 0.446], "cuesta-blanca": [528, 251, 0.154], "cuk": [1396, 752, 0.366], "definit": [659, 182, 0.246], "despegar": [502, 612, 0.476], "devre": [614, 143, 0.226], "diggit": [1394, 618, 0.415], "distrito-bs-as": [1407, 282, 0.674], "drims": [1992, 1588, 0.139], "educando": [764, 169, 0.241], "el-don": [1390, 381, 0.28], "el-mundo-del-juguete": [900, 675, 0.956], "equus": [824, 209, 0.331], "exellssior": [900, 675, 0.951], "farmacity": [889, 203, 0.338], "focu": [1075, 1070, 0.653], "fravega": [654, 509, 0.254], "galpon-de-ropa": [1400, 239, 0.307], "game-club": [1331, 654, 0.316], "ganga-home": [762, 159, 0.148], "garantia-ya": [1409, 711, 0.164], "get-the-look": [536, 323, 0.225], "green-eat": [1462, 258, 0.231], "grimoldi": [670, 367, 0.132], "havanna": [709, 636, 0.393], "homecollection": [817, 547, 0.12], "iey": [1382, 412, 0.384], "isadora-1": [506, 137, 0.148], "jano-s": [1086, 1095, 0.162], "key-biscayne": [1565, 506, 0.15], "kfc": [384, 353, 0.33], "king-of-the-kongo": [584, 251, 0.177], "lacardeuse": [894, 146, 0.281], "lacoste-1": [646, 113, 0.247], "lacoste": [753, 147, 0.273], "las-pepas": [683, 137, 0.28], "lazaro": [616, 128, 0.292], "levis-1": [664, 285, 0.591], "lucky-brand": [1035, 677, 0.271], "macowens": [900, 109, 0.313], "maldini": [464, 407, 0.173], "markova-1": [616, 102, 0.313], "markova": [736, 119, 0.304], "mas-vision": [864, 182, 0.21], "mcdonalds": [813, 542, 0.267], "milanga-co": [724, 96, 0.268], "mimo-co": [689, 122, 0.289], "miniso": [937, 1099, 0.697], "mostaza": [766, 474, 0.312], "motorola": [881, 212, 0.28], "movistar": [761, 193, 0.256], "mythic": [1425, 296, 0.22], "natura": [1384, 1043, 0.189], "neverland": [838, 480, 0.18], "new-balance": [519, 295, 0.342], "oneclick": [798, 159, 0.391], "pandora-logo": [878, 196, 0.281], "patagonia-flooring": [884, 341, 0.175], "paulacahen": [866, 287, 0.098], "penguin": [693, 249, 0.299], "pizza-alla-pala": [1406, 623, 0.212], "plaza-musica": [1087, 1087, 0.175], "plegaria": [966, 244, 0.457], "prototype": [726, 104, 0.43], "prune": [768, 212, 0.178], "puma": [515, 404, 0.214], "rip-curl": [678, 109, 0.412], "rouge": [1407, 371, 0.209], "safari": [866, 940, 0.128], "samsung": [597, 107, 0.425], "santa-bohemia": [632, 194, 0.089], "santander": [695, 139, 0.236], "selu-1": [900, 320, 0.223], "shibinda": [656, 131, 0.311], "simmons-1": [647, 409, 0.494], "skechers": [758, 84, 0.55], "skinko": [701, 144, 0.044], "starbucks-ok": [437, 439, 0.407], "sweet": [605, 119, 0.504], "swiss-medical": [859, 141, 0.187], "tascani": [620, 125, 0.276], "top-white": [1565, 182, 0.506], "tostado": [1265, 386, 0.498], "tucson": [536, 259, 0.193], "tussy": [542, 238, 0.438], "vacunar": [824, 252, 0.187], "vans": [525, 194, 0.511], "vdh": [1530, 638, 0.289], "victoria-s-secret": [698, 239, 0.15], "wanama-2": [868, 145, 0.228], "wine-up": [413, 413, 0.636], "yenny": [644, 245, 0.299], "zara": [1492, 633, 0.297]};
  var TB = B.slice().sort(function (x, y) { return (x[3].length * 7 + x[3].charCodeAt(0)) % 13 - (y[3].length * 7 + y[3].charCodeAt(0)) % 13; });
  var tiles = TB.map(function (b) {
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
    var cnt = tiles.filter(function (_, i) { return i % 3 === k; }).length;
    row.innerHTML = t + t;
    row.style.animationDuration = Math.round(cnt * [5.6, 6.4, 6][k]) + 's';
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
    b.onclick = function () { st.c = c; st.n = 0; $$('.chip', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(true); };
    chips.appendChild(b);
  });
  var fchips = $('#fchips');
  [['all', 'Todos los pisos'], ['PB', 'Planta baja'], ['1', 'Piso 1'], ['2', 'Piso 2'], ['3', 'Piso 3']].forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fchip'; b.setAttribute('aria-pressed', f[0] === st.f);
    b.textContent = f[0] === 'all' ? T('Todos los pisos') : f[0] === 'PB' ? T('Planta baja') : T('Piso') + ' ' + f[0];
    b.onclick = function () { st.f = f[0]; st.n = 0; $$('.fchip', fchips).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(true); };
    fchips.appendChild(b);
  });
  function render(anim) {
    var q = norm(st.q.trim());
    var list = B.filter(function (b) { return (st.c === 'Todas' || b[1] === st.c) && (st.f === 'all' || b[2] === st.f) && (!q || FUZZY(b[0], st.q)); });
    var lim = mobile.matches ? 8 : 12; if (!st.n) st.n = lim;
    var prevN = rail.children.length, shown = mobile.matches ? list : list.slice(0, st.n);
    rail.innerHTML = list.length ? shown.map(function (b) {
      var m = LM[b[3]] || [300, 225, .4], r = m[0] / m[1], area = 4200 * Math.min(1.6, Math.max(.75, Math.sqrt(.32 / m[2])));
      var h = Math.max(20, Math.min(64, Math.sqrt(area / r))), w = h * r; if (w > 140) { w = 140; h = w / r; }
      var sz = ' style="width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px"';
      return '<div class="bitem"><div class="blogo"><img class="k" src="' + ROOT + 'img/logos-k/' + b[3] + '.webp" alt="' + T('Logo de') + ' ' + b[0] + '" loading="lazy" decoding="async"' + sz + '><img class="c" src="' + ROOT + 'img/logos-c/' + b[3] + '.webp" alt="" loading="lazy" decoding="async"' + sz + '></div><div class="binfo"><span class="nm">' + b[0] + '</span><span class="fl">' + fname(b[2]) + '</span></div><span class="cat">' + T(b[1]) + '</span></div>';
    }).join('') : '<p class="empty">' + T('No encontramos esa marca.') + '</p>';
    /* De a tandas: "Ver más" suma una tanda y "Ver menos" vuelve a la primera, sin cargar las 124 de golpe */
    var mb = $('#bMore'), ml = $('#bLess'), left = list.length - shown.length;
    mb.hidden = left <= 0; mb.textContent = T('Ver más marcas') + ' (' + left + ')';
    ml.hidden = st.n <= lim || list.length <= lim;
    
    if (hasG && !reduce) { if (anim) gsap.from($$('.bitem', rail).slice(0, 12), { y: 24, opacity: 0, duration: .8, ease: 'expo.out', stagger: .03 }); else if (st.grow) gsap.from($$('.bitem', rail).slice(prevN), { y: 24, opacity: 0, duration: .8, ease: 'expo.out', stagger: .025 }); }
    st.grow = false;
    fitBox(true);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  /* Mobile: la caja muestra 3 filas y asoma la cuarta; se scrollea adentro */
  var box = $('#bscroll');
  function boxEnd() { box.classList.toggle('end', box.scrollTop + box.clientHeight >= box.scrollHeight - 4); }
  function fitBox(top) {
    /* solo en celular la caja scrollea adentro; en desktop la rueda sigue con la página */
    if (mobile.matches) box.setAttribute('data-lenis-prevent', ''); else box.removeAttribute('data-lenis-prevent');
    if (!mobile.matches) { box.style.maxHeight = ''; box.classList.add('end'); return; }
    var it = rail.querySelector('.bitem'); box.style.maxHeight = it ? Math.round(it.offsetHeight * 3.4) + 'px' : '';
    if (top) box.scrollTop = 0; boxEnd();
  }
  box.addEventListener('scroll', boxEnd, { passive: true });
  mobile.addEventListener && mobile.addEventListener('change', function () { st.n = 0; render(false); });
  $('#q').addEventListener('input', function (e) { st.q = e.target.value; st.n = 0; render(false); });
  $('#bMore').onclick = function () { st.n += mobile.matches ? 8 : 12; st.grow = true; render(false); };
  $('#bLess').onclick = function () { st.n = 0; render(false); var t = $('#marcas'); if (lenis) lenis.scrollTo(t, { offset: -40, duration: 1.2 }); else t.scrollIntoView({ behavior: 'smooth' }); };
  render(false);


  /* Novedades: la tarjeta activa se agranda y el carril avanza */
  var track = $('#ntrack'), cards = $$('.ncard', track), idx = 0, n = cards.length, GAP = 20;
  function sizes() {
    var w = track.parentNode.clientWidth;
    if (mobile.matches) return { on: Math.min(w - 66, 520), off: Math.min(w - 66, 520) * 0.78 };
    return { on: Math.min(w * 0.46, 860), off: Math.max(Math.min(w * 0.16, 280), 220) };
  }
  var calm = 0, hov = -1, fine = matchMedia('(hover:hover) and (pointer:fine)');
  function layout() {
    var s = sizes();
    /* la anterior queda asomando (también en desktop) para que se entienda que se puede volver */
    var peek = idx > 0 && mobile.matches ? 26 : 0, step = s.off + GAP;
    /* Al llegar al final, el carril se frena contra el borde derecho: no queda hueco y las anteriores vuelven a verse */
    var L = parseFloat(getComputedStyle(track.parentNode).paddingLeft) || 0, vis = track.parentNode.clientWidth - 2 * L;
    var S = Math.max(0, Math.min(idx * step - peek, (n - 1) * step + s.on - vis));
    if (idx === n - 1) S = Math.max(S, (n - 1) * step + s.on - vis);
    cards.forEach(function (c, i) { var big = i === idx || (i === hov && !mobile.matches); c.style.width = (big ? s.on : s.off) + 'px'; var x = i * step, gone = i < idx && x + s.off <= S + 1; c.classList.toggle('on', i === idx); c.classList.toggle('past', gone || (i < idx && x < S - 1)); c.classList.toggle('prev', i < idx && !gone && x < S - 1); c.classList.toggle('hov', i === hov && i !== idx); c.setAttribute('aria-hidden', i !== idx); });
    track.style.setProperty('--on', s.on + 'px');
    track.style.transform = 'translateX(' + (-S) + 'px)';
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
  cards.forEach(function (c, i) { c.addEventListener('click', function () { if (moved) return; if (i !== idx) go(i); else openDet(c); }); });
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
    /* un gesto = una novedad: se traba hasta que el trackpad deja de mandar inercia (220 ms quieto) y nunca más de una cada 700 ms */
    clearTimeout(wend); wend = setTimeout(function () { wlock = false; wx = 0; }, 220);
    if (wlock || Date.now() - wlast < 700) return;
    wx += e.deltaX;
    if (Math.abs(wx) > 30) { go(idx + (wx > 0 ? 1 : -1)); wx = 0; wlock = true; wlast = Date.now(); }
  }, { passive: false, capture: true });
  addEventListener('resize', layout);
  layout();

  /* Mapa interactivo: se carga al acercarse; en celular se activa con un toque para no trabar el scroll */
  var im = $('.imap');
  if (im) {
    var fr = $('iframe', im), tapB = $('.imgo', im);
    var load = function () { if (fr.src) return; fr.onload = function () { im.classList.add('ld'); }; fr.src = fr.dataset.src; };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px' }); io.observe(im); } else load();
    tapB.onclick = function () { load(); };
  }
  /* Los dos mapas: el scroll pasa de largo hasta que hacés clic; se desactivan al salir */
  document.querySelectorAll('.mapx').forEach(function (mx) {
    $('.imgo', mx).addEventListener('click', function () { mx.classList.add('on'); });
    mx.addEventListener('mouseleave', function () { mx.classList.remove('on'); });
    addEventListener('scroll', function () { if (mx.classList.contains('on')) { var r = mx.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) mx.classList.remove('on'); } }, { passive: true });
  });

  /* Newsletter (demo) */
  /* Cómo llegar: abierto o cerrado ahora (hora de Buenos Aires) */
  var vnow = $('#vnow');
  if (vnow) {
    var paintNow = function () {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var hh = +p.find(function (x) { return x.type === 'hour'; }).value % 24;
      var open = hh >= 10 && hh < 22;
      vnow.classList.toggle('off', !open);
      $('#vnowT').innerHTML = open ? '<b>' + T('Abierto ahora') + '</b> · ' + T('los locales cierran a las 22 hs') : '<b>' + T('Cerrado ahora') + '</b> · ' + T('abrimos a las 10 hs');
      vnow.hidden = false;
    };
    paintNow(); setInterval(paintNow, 60000);
  }

  /* Servicios: cada uno se despliega */
  $$('.sbtn').forEach(function (b) { b.addEventListener('click', function () { var li = b.parentNode, op = !li.classList.contains('open'); $$('.sacc li.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); $('.sbtn', o).setAttribute('aria-expanded', false); } }); li.classList.toggle('open', op); b.setAttribute('aria-expanded', op); if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 800); }); });

  /* Detalle de cada novedad */
  var nm = $('#nmodal'), lastF = null;
  function openDet(c) {
    lastF = document.activeElement;
    $('#nm-img').src = mobile.matches ? (c.querySelector('img').currentSrc || c.querySelector('img').src) : ROOT + c.getAttribute('data-big'); $('#nm-img').alt = c.querySelector('img').alt;
    $('#nm-w').textContent = c.querySelector('.when').textContent;
    $('#nm-t').textContent = c.querySelector('h3').textContent;
    $('#nm-b').innerHTML = c.querySelector('.ndet').innerHTML;
    nm.hidden = false; void nm.offsetWidth; nm.classList.add('open');
    if (lenis) lenis.stop(); document.documentElement.style.overflow = 'hidden';
    $('.nm-box', nm).scrollTop = 0; $('.nm-x', nm).focus();
  }
  function closeDet() {
    nm.classList.remove('open'); if (lenis) lenis.start(); document.documentElement.style.overflow = '';
    setTimeout(function () { nm.hidden = true; }, 600); if (lastF) lastF.focus();
  }
  $$('[data-close]', nm).forEach(function (b) { b.addEventListener('click', closeDet); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !nm.hidden) closeDet(); });

  /* Pop-up de newsletter: una vez por visita, cuando ya se bajó un buen tramo */
  var pop = $('#nlpop'), popDone = false;
  var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  function showPop() {
    if (popDone || ss('dotnl') || mobile.matches) return; popDone = true;
    pop.hidden = false; void pop.offsetWidth; pop.classList.add('open');
  }
  function hidePop() { pop.classList.remove('open'); ss('dotnl', '1'); setTimeout(function () { pop.hidden = true; }, 700); }
  if (pop) {
    var onSc = function () { var d = document.documentElement; if ((d.scrollTop || window.scrollY) / Math.max(1, d.scrollHeight - innerHeight) > .42) { showPop(); window.removeEventListener('scroll', onSc); } };
    window.addEventListener('scroll', onSc, { passive: true });
    setTimeout(showPop, 45000);
    $('.nlp-x', pop).onclick = hidePop;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop.classList.contains('open')) hidePop(); });
    $('#nlpf').addEventListener('submit', function (e) { e.preventDefault(); var nm1 = ($('#nlpn').value || '').trim().split(/\s+/)[0]; $('#nlpokT').textContent = nm1 ? T('¡Listo,') + ' ' + nm1 + '!' : T('¡Listo!'); $('#nlpf').hidden = true; $('#nlpok').hidden = false; ss('dotnl', '1'); setTimeout(hidePop, 2200); });
  }
  var nlf = $('#nlf');
  if (nlf) nlf.addEventListener('submit', function (e) { e.preventDefault(); nlf.hidden = true; $('#nlok').hidden = false; ss('dotnl', '1'); if (pop && !pop.hidden) hidePop(); });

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
  if (!hasG || reduce) { document.documentElement.classList.remove('js', 'pre-on'); var l0 = $('#pre'); if (l0) l0.remove(); startVideo(); return; }
  gsap.registerPlugin(ScrollTrigger);
  /* Stickers de Armá tu plan: entran junto al título, flotan, parallax con el scroll, se arrastran en desktop
     y un clic (sin arrastre) lleva a su parada */
  var psts = $$('.pst');
  if (psts.length) {
    var pfine = matchMedia('(hover:hover) and (pointer:fine)');
    var goStop = function (i) { var st = $('.tl .stop[data-i="' + i + '"]'); if (!st) return; if (lenis) lenis.scrollTo(st, { offset: -innerHeight * 0.3, duration: 1.4 }); else st.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    psts.forEach(function (b, n) {
      var px = $('.ppx', b), dx = 0, dy = 0, sx = 0, sy = 0, ox = 0, oy = 0, drag = false, down = false;
      if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.from(px, { opacity: 0, scale: .6, duration: 1.1, delay: .08 * n, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.popen', start: 'top 95%' } });
        var amp2 = mobile.matches ? 8 + n * 3 : 30 + n * 12;
        gsap.fromTo(b, { y: amp2 }, { y: -amp2, ease: 'none', scrollTrigger: { trigger: '.popen', start: 'top bottom', end: 'bottom top', scrub: 1.4 } });
      }
      b.addEventListener('pointerdown', function (e) { if (!pfine.matches) return; down = true; drag = false; sx = e.clientX; sy = e.clientY; ox = dx; oy = dy; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', function (e) {
        if (!down) return; var mx = e.clientX - sx, my = e.clientY - sy;
        if (!drag && Math.hypot(mx, my) > 5) { drag = true; b.classList.add('grab'); }
        if (drag) { dx = ox + mx; dy = oy + my; b.style.translate = dx + 'px ' + dy + 'px'; }
      });
      var up = function () { if (!down) return; down = false; b.classList.remove('grab'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('click', function (e) { if (drag) { e.preventDefault(); drag = false; return; } goStop(b.dataset.go); });
    });
  }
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

  /* Hero: el título sube línea por línea; el video queda quieto */
  function intro() {
    if (intro.done) return; intro.done = true; document.documentElement.classList.add('intro');
    loadVideo();
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: startVideo });
    /* el video no tiene animación de entrada (Mati): solo entran el texto y el header */
    tl.to('.hero-copy .line > span', { y: 0, duration: 1.4, stagger: .12 }, .2)
      .fromTo('[data-h]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, .7)
      .fromTo('.top .wrap > *', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06 }, .5);
    setTimeout(startVideo, 2000);
  }
  var poster = $('.hero .poster');
  var F = document.fonts, ready = [F ? Promise.all([F.load('1em "Bebas Neue"'), F.load('300 1em Quicksand'), F.load('500 1em Quicksand'), F.load('300 1em Montserrat')]).catch(function () {}) : Promise.resolve(), poster.decode ? poster.decode().catch(function () {}) : Promise.resolve()];
  var ld = $('#pre'), H = document.documentElement;
  if (!ld || H.classList.contains('pre-skip')) {
    Promise.all(ready).then(function () { requestAnimationFrame(intro); ScrollTrigger.refresh(); });
    setTimeout(intro, 1800);
  } else {
    /* Pantalla de carga: la línea arranca vacía y se llena de corrido. Avanza sola hasta el 85% mientras carga
       lo del hero (fuentes, foto y video); cuando está listo (mínimo .6 s) termina de llenarse y sube la cortina.
       Máximo 2,5 s aunque algo tarde */
    if (lenis) lenis.stop();
    loadVideo();
    var vid = reduce ? Promise.resolve() : new Promise(function (r) { if (video.readyState >= 3) r(); else { video.addEventListener('canplay', r, { once: true }); video.addEventListener('error', r, { once: true }); } });
    /* el llenado arranca por CSS apenas se pinta la pantalla (no espera a este script); los tiempos se cuentan desde que abrió la página */
    var bar = $('.pre-bar i', ld), finished = false;
    var finish = function () {
      if (finished) return; finished = true;
      try { sessionStorage.setItem('dotpre', 1); } catch (e) {}
      var now = getComputedStyle(bar).transform; bar.style.animation = 'none'; bar.style.transform = now; bar.offsetWidth;
      bar.style.transition = 'transform .35s cubic-bezier(.4,0,.2,1)'; bar.style.transform = 'scaleX(1)';
      setTimeout(function () {
        ld.classList.add('out'); H.classList.remove('pre-on'); if (lenis) lenis.start();
        setTimeout(function () { requestAnimationFrame(intro); ScrollTrigger.refresh(); }, 380);
        setTimeout(function () { ld.remove(); }, 1300);
      }, 450);
    };
    /* en celular más corta (Mati, 10/12): no espera al video (alcanza con el póster) y como mucho 1,6 s */
    var mob = mobile.matches, minT = mob ? 400 : 600, maxT = mob ? 1600 : 2500;
    Promise.all(mob ? ready : ready.concat([vid])).then(function () { setTimeout(finish, Math.max(0, minT - performance.now())); });
    setTimeout(finish, Math.max(0, maxT - performance.now()));
  }
  gsap.to('.hero-copy', { yPercent: 18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#heroVideo, .hero .poster', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Títulos fuera del hero: líneas que suben */
  $$('main section:not(.hero)').forEach(function (sec) {
    var lines = $$('.line > span', sec);
    if (!lines.length) return;
    gsap.to(lines, { y: 0, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: lines[0].closest('h2') || sec, start: 'top 95%' } });
  });

  /* Bloques que aparecen */
  var groups = new Map();
  $$('[data-r], [data-s]').forEach(function (el) {
    var p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el);
  });
  groups.forEach(function (els, p) {
    var items = [];
    els.forEach(function (el) { if (el.hasAttribute('data-s')) items = items.concat([].slice.call(el.children)); else items.push(el); });
    gsap.fromTo(items, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: p, start: 'top 95%' } });
  });

  /* Armá tu plan: cada fila aparece junta; la foto se abre desde el centro como una ventana */
  $$('.cgrid').forEach(function (row) {
    var cs = $$('[data-card]', row);
    var t = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 90%' } });
    t.from(cs, { opacity: 0, duration: 1.2, ease: 'power2.out', stagger: .08 })
     .fromTo($$('.ph', row), { clipPath: 'inset(18% 22% 18% 22% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.inOut', stagger: .08, clearProps: 'clipPath' }, 0)
     .from($$('.ph .zm', row), { scale: 1.35, duration: 2, ease: 'expo.out', stagger: .08 }, .2)
     .from($$('.num, h3, .foot', row), { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .05 }, .45);
    cs.forEach(function (c) {
      var img = $('.ph img', c);
      if (img) gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* Armá tu plan: la línea se dibuja con el scroll y cada parada se enciende al llegar */
  var tl = $('.tl');
  if (tl && !reduce) {
    document.documentElement.classList.add('js-tl');
    var stops = $$('.stop', tl), pimg = $$('.plan-ph img');
    /* ¡appa!: los celulares suben más rápido que la página y giran apenas con el scroll; con el mouse se inclinan hacia el cursor */
    var apar = $('.apar');
    if (apar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var amp = mobile.matches ? 14 : 90; /* en celular casi quieto: los badges quedan pegados a los celulares */
      gsap.fromTo(apar, { y: amp, rotate: 4 }, { y: -amp, rotate: -5, ease: 'none', scrollTrigger: { trigger: '.appa', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      /* las tiendas acompañan a los celulares en el scroll: la distancia entre ambos no cambia y nunca se tocan */
      gsap.fromTo('.amob', { y: amp }, { y: -amp, ease: 'none', scrollTrigger: { trigger: '.appa', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        var rx = gsap.quickTo(apar, 'rotationX', { duration: 1.4, ease: 'power3.out' }), ry = gsap.quickTo(apar, 'rotationY', { duration: 1.4, ease: 'power3.out' }), mx = gsap.quickTo(apar, 'x', { duration: 1.6, ease: 'power3.out' });
        $('.appa').addEventListener('mousemove', function (e) { var r = apar.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight; ry(dx * 16); rx(-dy * 12); mx(dx * 24); });
        $('.appa').addEventListener('mouseleave', function () { rx(0); ry(0); mx(0); });
      }
    }
    gsap.to('.tl-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 62%', end: 'bottom 62%', scrub: 1.8 } });
    /* Desktop: camino sinuoso que pasa por el punto de cada parada (curvas en S), se dibuja en naranja con el scroll;
       las fotos de cada parada se abren como una ventana cuando llegan */
    var tsvg = $('.tl-path', tl);
    if (tsvg) {
      var pbg = $('.bg', tsvg), pfg = $('.fg', tsvg), plen = 0, prog = { v: 0 };
      var drawPath = function () {
        if (mobile.matches) return;
        var tr = tl.getBoundingClientRect();
        var pts = stops.map(function (st, i) {
          var r = $('.stx', st).getBoundingClientRect();
          var x = i % 2 === 0 ? r.left - 62 + 7.5 : r.right + 62 - 7.5;
          return [x - tr.left, r.top - tr.top + 9.5];
        });
        var d = 'M' + pts[0][0] + ',' + (pts[0][1] - 90) + ' L' + pts[0][0] + ',' + pts[0][1];
        for (var i = 1; i < pts.length; i++) {
          /* los puntos de control se pasan hacia afuera: la curva hace una S amplia, como el boceto */
          var a = pts[i - 1], b = pts[i], my = (b[1] - a[1]) * .55, ox = (b[0] - a[0]) * .55;
          d += ' C' + (a[0] - ox) + ',' + (a[1] + my) + ' ' + (b[0] + ox) + ',' + (b[1] - my) + ' ' + b[0] + ',' + b[1];
        }
        pbg.setAttribute('d', d); pfg.setAttribute('d', d);
        plen = pfg.getTotalLength(); pfg.style.strokeDasharray = plen; pfg.style.strokeDashoffset = plen * (1 - prog.v);
      };
      drawPath();
      ScrollTrigger.addEventListener('refresh', drawPath);
      gsap.to(prog, { v: 1, ease: 'none', onUpdate: function () { if (plen) pfg.style.strokeDashoffset = plen * (1 - prog.v); }, scrollTrigger: { trigger: tl, start: 'top 55%', end: 'bottom 70%', scrub: 1.8 } });
      if (!mobile.matches) $$('.mph', tl).forEach(function (m) {
        gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 88%' } })
          .fromTo(m, { clipPath: 'inset(14% 18% 14% 18% round 120px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.6, ease: 'expo.inOut' })
          .from($('img', m), { scale: 1.3, duration: 2, ease: 'expo.out' }, .15);
      });
    }
    /* foto de la izquierda: cortina vertical en lugar del fundido. La nueva se descubre de abajo hacia arriba
       (de arriba hacia abajo al volver) y se asienta desde un zoom leve; la anterior se corre apenas, con parallax */
    var pbox = $('.plan-ph'), cur = 0, zi = 1;
    /* las fotos están ocultas hasta su turno: se cargan todas cuando la sección se acerca, así la cortina nunca descubre un hueco */
    if (pbox) ScrollTrigger.create({ trigger: pbox, start: 'top 200%', once: true, onEnter: function () { pimg.forEach(function (im) { im.loading = 'eager'; }); } });
    /* Cada foto nueva se apila arriba y se descubre sobre la que ya está, así nunca queda un hueco gris aunque se
       scrollee rápido. Las de abajo se ocultan recién cuando la de arriba terminó de cubrir todo. */
    var tween = { duration: 1.2, ease: 'power3.inOut' };
    pimg.forEach(function (im, i) { im.classList.remove('on'); if (i === 0) im.classList.add('vis'); im.style.zIndex = i === 0 ? 1 : 0; });
    var settle = function (top) {
      pimg.forEach(function (im) { if (im !== top) { gsap.killTweensOf(im); im.classList.remove('vis'); gsap.set(im, { clearProps: 'clipPath,transform' }); } });
    };
    var showPh = function (n) {
      if (n === cur || !pimg[n]) return;
      var dir = n > cur ? 1 : -1, nu = pimg[n], below = pimg[cur];
      if (nu.classList.contains('vis')) {
        /* volver a una foto que todavía está debajo: las de encima se recogen hacia donde vinieron */
        var z = +nu.style.zIndex;
        pimg.forEach(function (im) {
          if (im.classList.contains('vis') && +im.style.zIndex > z) {
            gsap.killTweensOf(im);
            gsap.to(im, Object.assign({ clipPath: dir > 0 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, tween));
          }
        });
        gsap.killTweensOf(nu);
        gsap.to(nu, Object.assign({ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, onComplete: function () { settle(nu); } }, tween));
      } else {
        nu.style.zIndex = ++zi; nu.classList.add('vis');
        gsap.fromTo(nu, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.12 },
          Object.assign({ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, onComplete: function () { settle(nu); } }, tween));
        gsap.to(below, Object.assign({ scale: 1.05 }, tween));
      }
      cur = n;
    };
    var setOn = function (k) {
      stops.forEach(function (st, i) { st.classList.toggle('on', i <= k); });
      /* vuelve el fundido original (Mati, 09/12: la cortina se trababa al subir y bajar) */
      pimg.forEach(function (im, i) { im.classList.toggle('on', i === Math.max(0, k)); });
    };
    stops.forEach(function (st, i) {
      ScrollTrigger.create({ trigger: st, start: 'top 62%', onEnter: function () { setOn(i); }, onLeaveBack: function () { setOn(i - 1); } });
    });
  }

  /* Novedades: cada tarjeta entra de a una */
  gsap.from('#ntrack .ncard', { x: 120, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '#ntrack', start: 'top 95%' } });

  /* Cinta de logos: aparece suave */
  /* toda la cinta entra junta apenas asoma el bloque (antes cada carril esperaba a estar bien adentro) */
  gsap.from('.mwrap', { opacity: 0, y: 30, duration: 1.4, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.mrows', start: 'top bottom' } });

  /* Grupos que nacen de a uno (servicios, historia, footer) */


  /* Marcas: tarjetas en cascada */
  gsap.from('#rail .bitem', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '#rail', start: 'top 96%' } });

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
  gsap.from('.hill', { opacity: 0, y: 40, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.hill', start: 'top 95%' } });

  /* Footer: la marca grande sube */
  gsap.from('.fbig', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.fbig', start: 'top 95%' } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
