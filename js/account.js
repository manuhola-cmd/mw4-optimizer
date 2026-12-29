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
    if (data && data.data && (!local || data.updated_at > local)) {
      const lang = state.lang;
      Object.keys(state).forEach((k) => {
        if (k !== "lang") delete state[k];
      });
      Object.assign(state, data.data, { lang });
      origSave();
      set(MT, data.updated_at);
      set(CT, data.updated_at);
      if (typeof run === "function") run();
    } else if (!data || local > (data.updated_at || "")) {
      push();
    }
  }

  const es = () => state.lang === "es";
  function draw() {
    if (user) {
      const m = user.user_metadata || {};
      const nm = m.full_name || m.name || m.user_name || (user.email || "").split("@")[0] || "Account";
      btn.textContent = nm.length > 16 ? nm.slice(0, 15) + "…" : nm;
      btn.classList.add("on");
      menu.innerHTML =
        '<p class="am-t">' +
        (es() ? "Tus specs se guardan en tu cuenta." : "Your specs are saved to your account.") +
        "</p>" +
        '<button type="button" class="am-b" data-a="out">' +
        (es() ? "Salir" : "Sign out") +
        "</button>";
    } else {
      btn.textContent = es() ? "Entrar" : "Sign in";
      btn.classList.remove("on");
      menu.innerHTML =
        '<p class="am-t">' +
        (es()
          ? "Entra para guardar tus specs y verlos en cualquier PC o teléfono."
          : "Sign in to save your specs and see them on any PC or phone.") +
        "</p>" +
        '<button type="button" class="am-b dc" data-a="discord">' +
        (es() ? "Seguir con Discord" : "Continue with Discord") +
        "</button>" +
        '<div class="am-or">' +
        (es() ? "o con tu email" : "or with your email") +
        "</div>" +
        '<form class="am-f"><input type="email" required maxlength="120" placeholder="you@email.com" /><button type="submit" class="am-b">' +
        (es() ? "Mandarme el link" : "Email me a link") +
        '</button></form><p class="am-msg" hidden></p>';
    }
  }
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    draw();
    menu.hidden = !menu.hidden;
  });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) menu.hidden = true;
  });
  const back = () => location.origin + "/app/";
  menu.addEventListener("click", async (e) => {
    const a = e.target.dataset && e.target.dataset.a;
    if (a === "discord") sb.auth.signInWithOAuth({ provider: "discord", options: { redirectTo: back() } });
    if (a === "out") {
      await sb.auth.signOut();
      menu.hidden = true;
    }
  });
  menu.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target,
      msg = menu.querySelector(".am-msg"),
      email = f.querySelector("input").value.trim();
    f.querySelector("button").disabled = true;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: back() } });
    msg.hidden = false;
    msg.textContent = error
      ? es()
        ? "No se pudo mandar ahora mismo. Prueba con Discord o en un rato."
        : "Couldn't send it right now. Try Discord, or again in a bit."
      : es()
      ? "Listo. Abre el link que te llegó al email."
      : "Done. Open the link we sent to your email.";
    f.querySelector("button").disabled = false;
  });

  sb.auth.onAuthStateChange((ev, session) => {
    const was = user && user.id;
    user = session ? session.user : null;
    draw();
    if (user && user.id !== was) setTimeout(sync, 0);
  });
  // Redraw the button text when the language changes
  document.querySelectorAll("#lang [data-v]").forEach((b) => b.addEventListener("click", () => setTimeout(draw, 0)));
  draw();
  // The site menu links here with ?signin=1: open the sign-in menu (unless already signed in)
  if (new URLSearchParams(location.search).get("signin")) {
    setTimeout(() => {
      if (!user) {
        draw();
        menu.hidden = false;
      }
    }, 400);
  }
})();
