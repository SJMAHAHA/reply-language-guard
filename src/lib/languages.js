export const DETECTABLE_LANGUAGES = [
  "en", "zh", "es", "ja", "ko", "fr", "de", "pt", "it", "ru",
  "ar", "hi", "tr", "vi", "th", "nl", "pl", "uk", "sv", "id",
];

const LANGUAGE_NAMES = {
  en: { en: "English", "zh-CN": "英语", es: "Inglés", ja: "英語", fr: "Anglais" },
  zh: { en: "Chinese", "zh-CN": "中文", es: "Chino", ja: "中国語", fr: "Chinois" },
  es: { en: "Spanish", "zh-CN": "西班牙语", es: "Español", ja: "スペイン語", fr: "Espagnol" },
  ja: { en: "Japanese", "zh-CN": "日语", es: "Japonés", ja: "日本語", fr: "Japonais" },
  ko: { en: "Korean", "zh-CN": "韩语", es: "Coreano", ja: "韓国語", fr: "Coréen" },
  fr: { en: "French", "zh-CN": "法语", es: "Francés", ja: "フランス語", fr: "Français" },
  de: { en: "German", "zh-CN": "德语", es: "Alemán", ja: "ドイツ語", fr: "Allemand" },
  pt: { en: "Portuguese", "zh-CN": "葡萄牙语", es: "Portugués", ja: "ポルトガル語", fr: "Portugais" },
  it: { en: "Italian", "zh-CN": "意大利语", es: "Italiano", ja: "イタリア語", fr: "Italien" },
  ru: { en: "Russian", "zh-CN": "俄语", es: "Ruso", ja: "ロシア語", fr: "Russe" },
  ar: { en: "Arabic", "zh-CN": "阿拉伯语", es: "Árabe", ja: "アラビア語", fr: "Arabe" },
  hi: { en: "Hindi", "zh-CN": "印地语", es: "Hindi", ja: "ヒンディー語", fr: "Hindi" },
  tr: { en: "Turkish", "zh-CN": "土耳其语", es: "Turco", ja: "トルコ語", fr: "Turc" },
  vi: { en: "Vietnamese", "zh-CN": "越南语", es: "Vietnamita", ja: "ベトナム語", fr: "Vietnamien" },
  th: { en: "Thai", "zh-CN": "泰语", es: "Tailandés", ja: "タイ語", fr: "Thaï" },
  nl: { en: "Dutch", "zh-CN": "荷兰语", es: "Neerlandés", ja: "オランダ語", fr: "Néerlandais" },
  pl: { en: "Polish", "zh-CN": "波兰语", es: "Polaco", ja: "ポーランド語", fr: "Polonais" },
  uk: { en: "Ukrainian", "zh-CN": "乌克兰语", es: "Ucraniano", ja: "ウクライナ語", fr: "Ukrainien" },
  sv: { en: "Swedish", "zh-CN": "瑞典语", es: "Sueco", ja: "スウェーデン語", fr: "Suédois" },
  id: { en: "Indonesian", "zh-CN": "印度尼西亚语", es: "Indonesio", ja: "インドネシア語", fr: "Indonésien" },
};

export function languageName(code, locale = "en") {
  const names = LANGUAGE_NAMES[code];
  return names?.[locale] ?? names?.en ?? code.toUpperCase();
}
