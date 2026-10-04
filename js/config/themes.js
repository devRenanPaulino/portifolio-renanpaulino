// Opções do seletor de tema (js/modules/theme-switcher.js). Para adicionar uma cor, inclua uma linha
// em ACCENTS: a conversão para oklch e o contraste nos dois modos são automáticos.
export const MODES = [
  { id: "dark", label: "Escuro" },
  { id: "light", label: "Claro" },
  { id: "auto", label: "Auto" },
];

// "volt" é o padrão do site: escolhê-lo remove o override e volta ao --volt do tokens.css.
export const DEFAULT_ACCENT = "volt";

export const ACCENTS = [
  { id: "volt", label: "Volt", hex: "#d4ff2a" },
  { id: "rosa", label: "Rosa", hex: "#ff4fa3" },
  { id: "ciano", label: "Ciano", hex: "#2ee6d6" },
  { id: "azul", label: "Azul", hex: "#4d8dff" },
  { id: "laranja", label: "Laranja", hex: "#ff8a1f" },
  { id: "roxo", label: "Roxo", hex: "#b57bff" },
];
