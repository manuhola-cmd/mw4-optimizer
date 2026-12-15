// Searchable dropdown: wraps a <select> (which stays the source of truth).
(function () {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");

  window.makeCombo = function (sel) {
    const wrap = document.createElement("div");
    wrap.className = "combo";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "combo-btn";
    const panel = document.createElement("div");
    panel.className = "combo-panel";
    const q = document.createElement("input");
    q.type = "search";
    q.className = "combo-q";
    q.autocomplete = "off";
    q.spellcheck = false;
    const list = document.createElement("div");
    list.className = "combo-list";
    panel.append(q, list);
    sel.after(wrap);
    wrap.append(btn, panel);
    sel.classList.add("combo-src");
    if (sel.id) {
      const lab = document.querySelector('label[for="' + sel.id + '"]');
      if (lab) lab.htmlFor = sel.id + "Combo";
      btn.id = sel.id + "Combo";
    }

    const label = () => {
      const o = sel.options[sel.selectedIndex];
      btn.textContent = o ? o.textContent : "";
      btn.classList.toggle("empty", !sel.value);
    };
    Object.defineProperty(sel, "value", {
      get() {
        return desc.get.call(this);
      },
      set(v) {
        desc.set.call(this, v);
        label();
      },
    });

    let items = [],
      act = -1;
    const render = () => {
      const tokens = q.value.trim().split(/\s+/).map(norm).filter(Boolean);
      list.innerHTML = "";
      items = [];
      let lastGroup = null;
      for (const o of sel.options) {
        if (!o.value) continue;
        const n = norm(o.textContent);
        if (!tokens.every((t) => n.includes(t))) continue;
        const g = o.parentNode.tagName === "OPTGROUP" ? o.parentNode.label : "";
        if (g && g !== lastGroup) {
          const h = document.createElement("div");
          h.className = "combo-grp";
          h.textContent = g;
          list.appendChild(h);
          lastGroup = g;
        }
        const d = document.createElement("div");
        d.className = "combo-opt" + (o.value === sel.value ? " sel" : "");
        d.textContent = o.textContent;
        d.addEventListener("mousedown", (e) => {
          e.preventDefault();
          pick(o.value);
        });
        list.appendChild(d);
        items.push([d, o.value]);
      }
      if (!items.length) {
        const e = document.createElement("div");
        e.className = "combo-none";
        e.textContent = (state.lang === "es" ? "No aparece: " : "Not found: ") + q.value;
        list.appendChild(e);
      }
      act = tokens.length && items.length ? 0 : -1;
      mark();
    };
    const mark = () => {
      items.forEach(([d], i) => d.classList.toggle("act", i === act));
      if (items[act]) items[act][0].scrollIntoView({ block: "nearest" });
    };
    const open = () => {
      document.querySelectorAll(".combo.open").forEach((c) => c !== wrap && c.classList.remove("open"));
      wrap.classList.add("open");
      q.value = "";
      q.placeholder = state.lang === "es" ? "Escribe para buscar… ej. 4060" : "Type to search… e.g. 4060";
      render();
      q.focus();
      const s = list.querySelector(".sel");
      if (s) s.scrollIntoView({ block: "center" });
    };
    const close = () => wrap.classList.remove("open");
    const pick = (v) => {
      sel.value = v;
      sel.dispatchEvent(new Event("change"));
      close();
      btn.focus();
    };

    btn.addEventListener("click", () => (wrap.classList.contains("open") ? close() : open()));
    q.addEventListener("input", render);
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") act = Math.min(act + 1, items.length - 1);
      else if (e.key === "ArrowUp") act = Math.max(act - 1, 0);
      else if (e.key === "Enter") return e.preventDefault(), items[act] && pick(items[act][1]);
      else if (e.key === "Escape") return close(), btn.focus();
      else return;
      e.preventDefault();
      mark();
    });
    document.addEventListener("mousedown", (e) => !wrap.contains(e.target) && close());
    label();
    return { refresh: label };
  };
})();
