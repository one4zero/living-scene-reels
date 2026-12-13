/**
 * Настройки оформления ролика. Заполняются по ответам при первом запуске (см. references/onboarding.md)
 * и копируются из reel-prefs.md в каждый новый ролик.
 */
export const BRAND = {
  /** Подпись автора, например "@handle". Пустая строка — без водяного знака. */
  watermark: "",
  /** Звук (пути внутри public/). Пустая строка — дорожки нет. Голос появляется после scripts/prep_voice.py. */
  audio: { voice: "", music: "", musicVol: 0.085, ambience: "" },
  /** Семейства шрифтов. Файлы скачивает scripts/get_fonts.py и сам пишет src/fonts.gen.ts. */
  fonts: { sans: "Geologica", serif: "Piazzolla", display: "Piazzolla", arabic: "Amiri" },
  /** Палитра: средние тона, кремовый текст, два акцента. Меняйте под выбранное настроение. */
  palette: {
    ink: "#1d3540",
    cream: "#fff8ee",
    silver: "#fff8ee",
    accent: "#ffc49b",
    accentHi: "#ffe0c7",
    mint: "#c4f0e2",
    lav: "#e4dcff",
    dim: "rgba(255,248,238,0.72)",
    faint: "rgba(255,248,238,0.25)",
    label: "#eef4ef",
    red: "#ff9a8a",
    stroke: "#173039",
    card: "#fffaf3",
    cardText: "#1d3540",
  },
};
