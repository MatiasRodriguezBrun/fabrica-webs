document.documentElement.classList.add('js');
if (/[?&]tema=oscuro/.test(location.search)) document.documentElement.classList.add('oscuro');
// Prueba de tipografías (Mati, 09/12): ?fuente=geist | inter | hanken
(function () {
  var F = { geist: ['Geist', 'Geist:wght@300..700'], inter: ['Inter Tight', 'Inter+Tight:wght@300..700'], hanken: ['Hanken Grotesk', 'Hanken+Grotesk:wght@300..700'] };
  var m = location.search.match(/[?&]fuente=(\w+)/), f = m && F[m[1]];
  if (!f) return;
  var l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=' + f[1] + '&display=swap';
  document.head.appendChild(l);
  var v = '"' + f[0] + '",system-ui,sans-serif', s = document.documentElement.style;
  s.setProperty('--k-display', v); s.setProperty('--k-body', v);
})();
