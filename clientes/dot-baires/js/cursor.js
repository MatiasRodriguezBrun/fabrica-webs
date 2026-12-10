/* Cursor del DOT: un punto (DOT = punto) que sigue al mouse con inercia.
   - Sobre links y botones crece a un halo suave.
   - Sobre una marca o un sticker toma su color (como el alfajor de Havanna).
   - Sobre zonas oscuras se pone blanco. Sobre campos de texto y mapas deja el cursor del sistema.
   Solo en desktop con mouse y sin "reducir movimiento". */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  var c = document.createElement('div');
  c.className = 'cur'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<i></i>';
  document.body.appendChild(c);
  root.classList.add('has-cur');

  var x = -100, y = -100, cx = -100, cy = -100, seen = false;
  window.addEventListener('pointermove', function (e) {
    x = e.clientX; y = e.clientY;
    if (!seen) { seen = true; cx = x; cy = y; c.classList.add('on'); }
    look(e.target);
  }, { passive: true });
  document.addEventListener('pointerleave', function () { c.classList.remove('on'); seen = false; });
  window.addEventListener('blur', function () { c.classList.remove('on'); seen = false; });
  document.addEventListener('pointerdown', function () { c.classList.add('c-down'); });
  document.addEventListener('pointerup', function () { c.classList.remove('c-down'); });

  (function tick() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    requestAnimationFrame(tick);
  })();

  /* Color de una imagen (promedio de los píxeles con color; si es monocromo, el más oscuro) */
  var cache = new WeakMap();
  function tint(img) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    if (cache.has(img)) return cache.get(img);
    var col = null;
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 32;
      var g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, 32, 32);
      var d = g.getImageData(0, 0, 32, 32).data, r = 0, gg = 0, b = 0, n = 0, dk = [255, 255, 255], dl = 999;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 160) continue;
        var R = d[i], G = d[i + 1], B = d[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), L = (mx + mn) / 2;
        if (L < dl) { dl = L; dk = [R, G, B]; }
        if (mx - mn > 40 && L > 30 && L < 225) { r += R; gg += G; b += B; n++; }
      }
      col = n > 12 ? 'rgb(' + (r / n | 0) + ',' + (gg / n | 0) + ',' + (b / n | 0) + ')' : (dl < 200 ? 'rgb(' + dk.join(',') + ')' : null);
    } catch (e) { col = null; }
    cache.set(img, col);
    return col;
  }

  var DARK = '.hero, .news, .svc, footer, .pre';
  var last = null;
  function look(t) {
    if (t === last) return; last = t;
    if (!t || !t.closest) return;
    var cls = '', col = '';
    if (t.closest('input, textarea, select, iframe, .gmap, .mapx, [contenteditable]')) cls = 'c-off';
    else {
      var brand = t.closest('.bitem, .marquee > *');
      var st = t.closest('.pst');
      var btn = t.closest('.btn');
      var link = t.closest('a, button, [role="button"], label, summary, .ncard');
      if (st) { cls = 'c-big'; col = tint(st.querySelector('img')); }
      else if (brand) { cls = 'c-big'; col = tint(brand.querySelector('img.c') || brand.querySelector('img')); }
      else if (btn) cls = 'c-btn';
      else if (link) cls = 'c-link';
      var top = t.closest('header.top');
      if (!col && (t.closest(DARK) || (top && !top.classList.contains('scrolled') && !document.body.classList.contains('menu-open')))) cls += ' c-light';
    }
    c.className = 'cur on ' + cls + (c.classList.contains('c-down') ? ' c-down' : '');
    c.style.setProperty('--cc', col || '');
  }
})();
