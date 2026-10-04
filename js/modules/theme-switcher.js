import { $, $$ } from "../utils/dom.js";
import { prefersReducedMotion } from "../utils/env.js";
import { hexToOklch } from "../utils/color.js";
import { MODES, ACCENTS, DEFAULT_ACCENT } from "../config/themes.js";

/**
 * Botão flutuante + painel para trocar modo (escuro/claro/auto) e cor de destaque.
 * O estado vive em window.RPTheme (js/theme-core.js, carregado no <head>); aqui é só a interface.
 */
export function initThemeSwitcher() {
  const theme = window.RPTheme;
  const root = $("#theme");
  if (!theme || !root) return;

  const fab = $("#themeFab");
  const panel = $("#themePanel");
  const modes = $("#themeModes");
  const swatches = $("#themeSwatches");
  let custom = null; // { label, input } da cor livre

  // ── montagem ────────────────────────────────────────────────────────────────
  MODES.forEach(({ id, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.mode = id;
    button.textContent = label;
    modes.appendChild(button);
  });

  ACCENTS.forEach(({ id, label, hex }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sw";
    button.dataset.accent = id;
    button.style.setProperty("--sw", hex);
    button.setAttribute("aria-label", `Cor ${label}`);
    button.title = label;
    swatches.appendChild(button);
  });

  const label = document.createElement("label");
  label.className = "sw sw-custom";
  label.title = "Escolher outra cor";
  label.innerHTML =
    '<input type="color" value="#d4ff2a" aria-label="Escolher outra cor de destaque" />';
  swatches.appendChild(label);
  custom = { label, input: label.querySelector("input") };

  root.hidden = false;

  // ── estado → interface ──────────────────────────────────────────────────────
  function sync() {
    const { mode, accent } = theme.get();
    const accentId = accent ? accent.id : DEFAULT_ACCENT;

    $$("button", modes).forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
    );
    $$(".sw[data-accent]", swatches).forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.accent === accentId)),
    );

    const isCustom = accentId === "custom";
    custom.label.classList.toggle("is-active", isCustom);
    custom.label.classList.toggle("is-set", isCustom);
    if (isCustom) {
      custom.label.style.setProperty("--sw", accent.hex);
      custom.input.value = accent.hex;
    }
  }

  // ── ações ───────────────────────────────────────────────────────────────────
  /** Troca claro/escuro com um fade suave quando o navegador suporta (e o usuário aceita movimento). */
  function setMode(mode) {
    const run = () => theme.set({ mode });
    if (document.startViewTransition && !prefersReducedMotion) document.startViewTransition(run);
    else run();
  }

  function setAccent(id, hex) {
    if (id === DEFAULT_ACCENT) {
      theme.set({ accent: null });
      return;
    }
    theme.set({ accent: { id, hex, ...hexToOklch(hex) } });
  }

  modes.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-mode]");
    if (button) setMode(button.dataset.mode);
  });

  swatches.addEventListener("click", (e) => {
    const button = e.target.closest(".sw[data-accent]");
    if (!button) return;
    const preset = ACCENTS.find((a) => a.id === button.dataset.accent);
    setAccent(preset.id, preset.hex);
  });

  // Arrastar no seletor nativo dispara "input" várias vezes por segundo: agrupa em um por frame.
  let frame = 0;
  custom.input.addEventListener("input", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => setAccent("custom", custom.input.value));
  });

  $("#themeReset").addEventListener("click", () => theme.reset());

  // ── abrir / fechar ──────────────────────────────────────────────────────────
  function open() {
    panel.inert = false;
    fab.setAttribute("aria-expanded", "true");
    ($("button[aria-pressed='true']", modes) || fab).focus({ preventScroll: true });
  }

  function close({ restoreFocus = false } = {}) {
    panel.inert = true;
    fab.setAttribute("aria-expanded", "false");
    if (restoreFocus) fab.focus({ preventScroll: true });
  }

  const isOpen = () => fab.getAttribute("aria-expanded") === "true";

  fab.addEventListener("click", () => (isOpen() ? close() : open()));
  $("#themeClose").addEventListener("click", () => close({ restoreFocus: true }));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) close({ restoreFocus: true });
  });

  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !root.contains(e.target)) close();
  });

  addEventListener("themechange", sync);
  sync();
}
