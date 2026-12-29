// Shared: language toggle (same saved setting as the app) and mobile menu
(function () {
  let st = {};
  try { st = JSON.parse(localStorage.getItem("mw4opt") || "{}") || {}; } catch (e) {}
  const els = [...document.querySelectorAll("[data-es],[data-es-html]")];
  els.forEach((el) => (el.dataset.en = el.innerHTML));
  function apply(l) {
    document.documentElement.lang = l;
    els.forEach((el) => { el.innerHTML = l === "es" ? el.dataset.esHtml || el.dataset.es : el.dataset.en; });
    document.querySelectorAll("[data-es-ph]").forEach((el) => {
      if (!el.dataset.enPh) el.dataset.enPh = el.placeholder;
      el.placeholder = l === "es" ? el.dataset.esPh : el.dataset.enPh;
    });
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.l === l));
  }
  const lang = st.lang || ((navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en");
  apply(lang);
  document.querySelectorAll(".lang button").forEach((b) =>
    b.addEventListener("click", () => {
      st.lang = b.dataset.l;
      try { localStorage.setItem("mw4opt", JSON.stringify(st)); } catch (e) {}
      apply(st.lang);
    })
  );
  const nav = document.querySelector(".nav"), bg = document.querySelector(".nav .burger");
  if (nav && bg) {
    const links = nav.querySelector(".links"), open = nav.querySelector(".open");
    if (links && open && !links.querySelector(".mopen")) {
      const m = open.cloneNode(true);
      m.className = "mopen";
      links.appendChild(m);
      els.push(m);
    }
    bg.innerHTML = "<span></span><span></span><span></span>";
    const set = (on) => {
      nav.classList.toggle("openm", on);
      document.body.classList.toggle("menu-open", on);
      bg.setAttribute("aria-expanded", on ? "true" : "false");
      document.documentElement.style.setProperty("--navh", nav.offsetHeight + "px");
    };
    bg.addEventListener("click", () => set(!nav.classList.contains("openm")));
    nav.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }
  // fade cards in as you scroll
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = document.querySelectorAll("section h2, section .h2sub, .bench, .step, .acard, .gcard, .pteaser, .letus, .stutcard, .sc, .faq details, .way");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = (i % 3) * 0.07 + "s"; io.observe(el); });
  }
})();
