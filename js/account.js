// Accounts (Supabase): sign in with Discord or an email link, and keep specs + checkmarks in the cloud.
// Without an account everything still works as before, saved only in this browser.
(function () {
  if (!window.supabase || !window.supabase.createClient) return;
  const sb = window.supabase.createClient("https://ikfdnsnsbwcvbbbojkqv.supabase.co", "sb_publishable_md19U7-zTdQcb_8xsV9Jtg_EUeKuuBI", {
    auth: { persistSession: true, detectSessionInUrl: true, flowType: "pkce" },
  });
  const btn = document.getElementById("acctBtn"),
    menu = document.getElementById("acctMenu");
  if (!btn || !menu) return;
  const MT = "mw4opt_mtime",
    CT = "mw4opt_cloud";
  const now = () => new Date().toISOString();
  const get = (k) => {
    try {
      return localStorage.getItem(k) || "";
    } catch (e) {
      return "";
    }
  };
  const set = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
  let user = null,
    timer = null;

  // What goes to the cloud: everything but the language and the form position
  const pack = () => {
    const o = Object.assign({}, state);
    delete o.lang;
    delete o.step;
    delete o.editing;
    return o;
  };
  async function push() {
    if (!user) return;
    const at = now();
    const { error } = await sb.from("user_specs").upsert({ user_id: user.id, data: pack(), updated_at: at });
    if (!error) set(CT, at);
  }
  // Every local save marks the time and, when signed in, uploads a moment later
  const origSave = save;
  save = function () {
    origSave();
    set(MT, now());
    if (user) {
      clearTimeout(timer);
      timer = setTimeout(push, 1500);
    }
  };
  // "Delete specs" writes storage directly: mark it so the empty state wins on the next load
  const del = document.getElementById("delSpecs");
  if (del) del.addEventListener("click", () => set(MT, now()), true);

  async function sync() {
    const { data, error } = await sb.from("user_specs").select("data, updated_at").eq("user_id", user.id).maybeSingle();
    if (error) return;
    const local = get(MT);
    // Cloud wins when it has specs and is newer, unless you're in the middle of filling the form
    if (data && data.data && data.data.gpu && !state.editing && (!local || data.updated_at > local)) {
      const keep = { lang: state.lang, step: state.step, editing: state.editing };
      Object.assign(state, data.data, keep);
      if (typeof GPU_RENAMED !== "undefined" && GPU_RENAMED[state.gpu]) state.gpu = GPU_RENAMED[state.gpu];
      origSave();
      set(MT, data.updated_at);
      set(CT, data.updated_at);
      if (typeof run === "function") run();
    } else if (!data || local > (data.updated_at || "")) {
      push();
    }
  }

  const es = () => state.lang === "es";
  const esc = (x) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function draw() {
    if (!user) {
      btn.textContent = es() ? "Entrar" : "Sign in";
      btn.classList.remove("on");
      menu.hidden = true;
      return;
    }
    const m = user.user_metadata || {};
    const nm = m.full_name || m.name || m.user_name || (user.email || "").split("@")[0] || "Account";
    btn.textContent = nm.length > 16 ? nm.slice(0, 15) + "…" : nm;
    btn.classList.add("on");
    const pic = m.avatar_url ? '<img src="' + esc(m.avatar_url) + '" alt="" />' : "<span>" + esc(nm.slice(0, 1).toUpperCase()) + "</span>";
    const specs = state.gpu
      ? esc([state.gpu.replace(/^(NVIDIA|AMD|Intel) /, ""), (state.cpu || "").replace(/^(AMD|Intel) /, "")].filter(Boolean).join(" · "))
      : es()
      ? "Todavía no has puesto tus specs."
      : "You haven't added your specs yet.";
    menu.innerHTML =
      '<div class="am-p">' + pic + "<div><b>" + esc(nm) + "</b><small>" + esc(user.email || "") + "</small></div></div>" +
      '<div class="am-s"><small>' + (es() ? "Tu PC" : "Your PC") + "</small>" + specs + "</div>" +
      '<p class="am-t">' + (es() ? "Tus specs y lo que marcas se guardan en tu cuenta." : "Your specs and checkmarks are saved to your account.") + "</p>" +
      '<button type="button" class="am-b" data-a="edit">' + (state.gpu ? (es() ? "Cambiar specs" : "Edit specs") : es() ? "Poner mis specs" : "Add my specs") + "</button>" +
      '<button type="button" class="am-b ghost" data-a="out">' + (es() ? "Salir" : "Sign out") + "</button>";
  }
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!user) {
      location.href = "/account/";
      return;
    }
    draw();
    menu.hidden = !menu.hidden;
  });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) menu.hidden = true;
  });
  menu.addEventListener("click", async (e) => {
    const a = e.target.dataset && e.target.dataset.a;
    if (a === "edit") {
      menu.hidden = true;
      const ed = document.getElementById("editSpecs");
      if (ed && state.gpu) ed.click();
    }
    if (a === "out") {
      await sb.auth.signOut();
      menu.hidden = true;
    }
  });
  // Terms: new accounts accept them on the sign-up page; Discord accounts are stamped here
  async function terms() {
    const m = user.user_metadata || {};
    if (m.terms_accepted_at) return true;
    const at = get("st_terms");
    if (at) {
      await sb.auth.updateUser({ data: { terms_accepted_at: at } });
      try { localStorage.removeItem("st_terms"); } catch (e) {}
      return true;
    }
    const ok = confirm(
      es()
        ? "Para usar tu cuenta, acepta los términos y la privacidad de Spicy Tweaks (spicytweaks.com/legal). ¿Aceptas?"
        : "To use your account, accept the Spicy Tweaks terms and privacy (spicytweaks.com/legal). Do you accept?"
    );
    if (ok) {
      await sb.auth.updateUser({ data: { terms_accepted_at: new Date().toISOString() } });
      return true;
    }
    await sb.auth.signOut();
    return false;
  }
  const wantProfile = new URLSearchParams(location.search).get("profile");
  sb.auth.onAuthStateChange((ev, session) => {
    const was = user && user.id;
    user = session ? session.user : null;
    draw();
    if (user && user.id !== was)
      setTimeout(async () => {
        if (!(await terms())) return;
        await sync();
        if (wantProfile) {
          draw();
          menu.hidden = false;
          history.replaceState(null, "", location.pathname);
        }
      }, 0);
  });
  if (new URLSearchParams(location.search).get("signin")) location.replace("/account/");
  // Redraw the button text when the language changes
  document.querySelectorAll("#lang [data-v]").forEach((b) => b.addEventListener("click", () => setTimeout(draw, 0)));
  draw();
})();
