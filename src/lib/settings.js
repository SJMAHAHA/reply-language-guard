export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  uiLocale: "en",
  allowedLanguages: ["en", "zh"],
  confidenceThreshold: 0.9,
  shortTextExempt: true,
  shortTextLength: 30,
});

export function normalizeSettings(value = {}) {
  const allowedLanguages = Array.isArray(value.allowedLanguages)
    ? [...new Set(value.allowedLanguages.filter((item) => typeof item === "string"))]
    : DEFAULT_SETTINGS.allowedLanguages;

  return {
    enabled: typeof value.enabled === "boolean" ? value.enabled : DEFAULT_SETTINGS.enabled,
    uiLocale: typeof value.uiLocale === "string" ? value.uiLocale : DEFAULT_SETTINGS.uiLocale,
    allowedLanguages: allowedLanguages.length ? allowedLanguages : DEFAULT_SETTINGS.allowedLanguages,
    confidenceThreshold: Number.isFinite(Number(value.confidenceThreshold))
      ? Math.min(0.99, Math.max(0.5, Number(value.confidenceThreshold)))
      : DEFAULT_SETTINGS.confidenceThreshold,
    shortTextExempt:
      typeof value.shortTextExempt === "boolean"
        ? value.shortTextExempt
        : DEFAULT_SETTINGS.shortTextExempt,
    shortTextLength: Number.isFinite(Number(value.shortTextLength))
      ? Math.min(100, Math.max(5, Math.round(Number(value.shortTextLength))))
      : DEFAULT_SETTINGS.shortTextLength,
  };
}
