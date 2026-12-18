(() => {
  const EN = {
    photo: "Photo pending",
    role: "Business Development · GTM · Startups",
    bio: "Digital Business graduate with experience across B2B SaaS sales, go-to-market execution, customer relationships and early-stage startups. I enjoy working with founders and product teams to turn customer insights into commercial action.",
    loc: "Buenos Aires, Argentina",
    remote: "Open to remote or hybrid roles",
    s1: "of 2025 annual quota as a BDR",
    s2: "qualified meetings against target",
    months: "months",
    s3: "from BDR to Account Executive at ClearSale",
    pathT: "My path",
    pend: "Date pending",
    notco: "Role and details pending",
    d1: "Aug 2024 – Mar 2025",
    boris: "Startup environment working directly with the founder. Cross-functional across product, operations, customer success and the commercial cycle. Used customer feedback to inform product priorities and joined discovery, onboarding and customer relationships.",
    d2: "Mar 2025 – Jun 2026",
    bdr: "Outbound prospecting and qualified pipeline generation using LinkedIn, cold email and events across Mexico, Colombia, Ecuador and LATAM. Prospect qualification and handoff to AEs.",
    quotaT: "155% of quota",
    quota: "82 qualified meetings against a target of 53.",
    d3: "Jul 2026 – Present",
    ae: "I run the full SMB sales cycle: discovery, demos, proposals, negotiation and closing. I sell eCommerce fraud prevention and brand protection across LATAM, working with technical and integration teams. Typical deals of USD 1 to 1,000 MRR.",
    d4: "Nov 2026",
    grad: "Bachelor's Degree in Digital Business · Graduated",
    skillsT: "What I do",
    k1: "Outbound prospecting", k2: "GTM execution", k3: "Full-cycle SMB sales",
    k4: "Discovery & demos", k5: "Pipeline management", k6: "Product feedback",
    k7: "Cross-functional collaboration",
    stackT: "My stack",
    t1: "CRM & pipeline", t2: "Prospecting", t3: "Docs & organization",
    t4: "AI for research & writing", t5: "Mail & calendar",
    langT: "Languages", es: "Spanish", en: "English", native: "Native",
    outT: "Outside work", h2: "Music", h3: "Podcasts", h4: "Football",
    ctaT: "Let's talk", ctaMail: "Email me"
  };

  const nodes = [...document.querySelectorAll("[data-i18n]")];
  const ES = {};
  nodes.forEach(n => { ES[n.dataset.i18n] ??= n.textContent; });
  const btns = document.querySelectorAll(".lang button");

  function setLang(l) {
    const d = l === "en" ? EN : ES;
    nodes.forEach(n => { const v = d[n.dataset.i18n]; if (v) n.textContent = v; });
    document.documentElement.lang = l;
    btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
    try { localStorage.setItem("lang", l); } catch (e) {}
  }
  btns.forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  const q = new URLSearchParams(location.search).get("lang");
  const start = q || saved || (navigator.language.startsWith("es") ? "es" : "en");
  if (start !== "es") setLang(start);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Contadores
  function count(el) {
    const to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1200;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = 0;
    requestAnimationFrame(step);
  }

  // Entradas
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".count").forEach(count);
    io.unobserve(e.target);
  }), { threshold: .15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // Línea de tiempo que se llena al scrollear
  const tl = document.querySelector(".timeline");
  const ms = [...tl.querySelectorAll(".ms")];
  function onScroll() {
    const r = tl.getBoundingClientRect();
    const mid = innerHeight * 0.6;
    const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    tl.style.setProperty("--p", p);
    ms.forEach(m => { if (m.getBoundingClientRect().top < mid) m.classList.add("on"); });
  }
  if (reduce) ms.forEach(m => m.classList.add("on"));
  else { addEventListener("scroll", onScroll, { passive: true }); onScroll(); }
})();
