(() => {
  const root = document.documentElement;
  const btns = document.querySelectorAll(".lang button");

  function setLang(l) {
    root.lang = l;
    btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
    try { localStorage.setItem("lang", l); } catch (e) {}
  }
  btns.forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  const q = new URLSearchParams(location.search).get("lang");
  setLang(q || saved || (navigator.language.startsWith("es") ? "es" : "en"));

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entradas
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // Línea de experiencia que se llena al scrollear
  const tl = document.querySelector(".timeline");
  const ms = [...tl.querySelectorAll(".ms")];
  function onScroll() {
    const r = tl.getBoundingClientRect();
    const mid = innerHeight * 0.6;
    tl.style.setProperty("--p", Math.max(0, Math.min(1, (mid - r.top) / r.height)));
    ms.forEach(m => { if (m.getBoundingClientRect().top < mid) m.classList.add("on"); });
  }
  if (reduce) ms.forEach(m => m.classList.add("on"));
  else { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll(); }
})();
