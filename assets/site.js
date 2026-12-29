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
    bg.addEventListener("click", () => nav.classList.toggle("openm"));
    nav.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("openm")));
  }
})();
