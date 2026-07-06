import { eld } from "eld/extrasmall";

const SCRIPT_FALLBACKS = [
  { language: "ja", pattern: /[\p{Script=Hiragana}\p{Script=Katakana}]/u },
  { language: "ko", pattern: /\p{Script=Hangul}/u },
  { language: "zh", pattern: /\p{Script=Han}/u },
  { language: "th", pattern: /\p{Script=Thai}/u },
  { language: "he", pattern: /\p{Script=Hebrew}/u },
  { language: "el", pattern: /\p{Script=Greek}/u },
  { language: "hy", pattern: /\p{Script=Armenian}/u },
  { language: "ka", pattern: /\p{Script=Georgian}/u },
];

function detectDistinctiveScript(text) {
  return SCRIPT_FALLBACKS.find(({ pattern }) => pattern.test(text))?.language ?? "";
}

export function cleanReplyText(text) {
  return String(text ?? "")
    .replace(/https?:\/\/\S+/giu, " ")
    .replace(/@[\p{L}\p{N}_]+/gu, " ")
    .replace(/#[\p{L}\p{N}_]+/gu, (tag) => tag.slice(1))
    .replace(/\s+/g, " ")
    .trim();
}

export function detectReplyLanguage(text) {
  const cleaned = cleanReplyText(text);
  if (!cleaned) return { language: "", confidence: 0, reliable: false, length: 0, source: "none" };

  const result = eld.detect(cleaned);
  const scores = result.getScores();
  const values = Object.values(scores).sort((a, b) => b - a);
  const top = values[0] ?? 0;
  const margin = top - (values[1] ?? 0);
  const reliable = result.isReliable();
  const scriptLanguage = detectDistinctiveScript(cleaned);

  if (!reliable && scriptLanguage) {
    return {
      language: scriptLanguage,
      confidence: 0.97,
      reliable: true,
      length: [...cleaned].length,
      source: "script",
    };
  }

  const confidence = reliable
    ? Math.min(0.99, 0.82 + 0.17 * Math.min(1, top + margin))
    : Math.min(0.79, top);

  return {
    language: result.language,
    confidence,
    reliable,
    length: [...cleaned].length,
    source: "detector",
  };
}

export function shouldFoldReply(text, settings) {
  const detection = detectReplyLanguage(text);
  if (!settings.enabled || !detection.language || !detection.reliable) return { fold: false, ...detection };
  if (settings.shortTextExempt && detection.length < settings.shortTextLength) {
    return { fold: false, ...detection };
  }

  return {
    fold:
      !settings.allowedLanguages.includes(detection.language) &&
      detection.confidence >= settings.confidenceThreshold,
    ...detection,
  };
}
