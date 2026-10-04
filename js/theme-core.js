// Script clássico (não módulo), carregado no <head> ANTES do CSS: aplica o tema salvo antes do
// primeiro frame, para o site não piscar escuro quando o visitante escolheu o claro.
// A interface (botão e painel) fica em js/modules/theme-switcher.js e usa window.RPTheme.
//
// Estado salvo em localStorage ("rp-theme"):
//   { mode: "dark" | "light" | "auto", accent: null | { id, hex, l, c, h } }
// accent null = cor padrão do site (--volt do tokens.css). l/c/h são a cor em oklch.
(function () {
  var KEY = "rp-theme";
  var root = document.documentElement;
  var media = matchMedia("(prefers-color-scheme: light)");
  // Mesmos valores de --ink em css/base/tokens.css (barra do navegador no celular).
  var CHROME = { dark: "#0d0f0b", light: "#f3f2eb" };
  var state = { mode: "dark", accent: null };

  function isNum(value, min, max) {
    return typeof value === "number" && isFinite(value) && value >= min && value <= max;
  }

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (!saved) return;
      if (saved.mode === "dark" || saved.mode === "light" || saved.mode === "auto") {
        state.mode = saved.mode;
      }
      var a = saved.accent;
      if (
        a &&
        /^#[0-9a-f]{6}$/i.test(a.hex) &&
        /^[a-z-]{1,16}$/.test(a.id) &&
        isNum(a.l, 0, 1) &&
        isNum(a.c, 0, 0.5) &&
        isNum(a.h, 0, 360)
      ) {
        state.accent = { id: a.id, hex: a.hex, l: a.l, c: a.c, h: a.h };
      }
    } catch (e) {
      /* localStorage bloqueado ou JSON inválido: segue com o padrão */
    }
  }

  function resolved() {
    return state.mode === "auto" ? (media.matches ? "light" : "dark") : state.mode;
  }

  function apply() {
    var mode = resolved();
    if (mode === "light") root.setAttribute("data-mode", "light");
    else root.removeAttribute("data-mode");

    var a = state.accent;
    if (a) {
      root.setAttribute("data-accent", a.id);
      root.style.setProperty("--a-l", a.l);
      root.style.setProperty("--a-c", a.c);
      root.style.setProperty("--a-h", a.h);
    } else {
      root.removeAttribute("data-accent");
      root.style.removeProperty("--a-l");
      root.style.removeProperty("--a-c");
      root.style.removeProperty("--a-h");
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", CHROME[mode]);
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* sem armazenamento: a escolha vale só nesta visita */
    }
  }

  function snapshot() {
    return { mode: state.mode, resolved: resolved(), accent: state.accent && { ...state.accent } };
  }

  function announce() {
    dispatchEvent(new CustomEvent("themechange", { detail: snapshot() }));
  }

  window.RPTheme = {
    get: snapshot,
    /** set({ mode?, accent? }). accent: objeto { id, hex, l, c, h } ou null para voltar ao padrão. */
    set: function (patch) {
      if (patch.mode) state.mode = patch.mode;
      if ("accent" in patch) state.accent = patch.accent;
      apply();
      save();
      announce();
    },
    reset: function () {
      state = { mode: "dark", accent: null };
      apply();
      try {
        localStorage.removeItem(KEY);
      } catch (e) {
        /* ignora */
      }
      announce();
    },
  };

  // No modo "auto", acompanha o sistema operacional em tempo real.
  media.addEventListener("change", function () {
    if (state.mode !== "auto") return;
    apply();
    announce();
  });

  load();
  apply();
})();
