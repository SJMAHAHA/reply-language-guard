import assert from "node:assert/strict";
import test from "node:test";
import { detectReplyLanguage, shouldFoldReply } from "../src/lib/detection.js";
import { DEFAULT_SETTINGS } from "../src/lib/settings.js";

test("detects common reply languages locally", () => {
  assert.equal(detectReplyLanguage("Hola, muchas gracias por compartir esta información tan interesante.").language, "es");
  assert.equal(detectReplyLanguage("これは日本語で書かれた返信です。とても興味深い内容です。").language, "ja");
  assert.equal(detectReplyLanguage("This is a sufficiently long English reply for reliable detection.").language, "en");
});

test("folds a reliable disallowed language", () => {
  const result = shouldFoldReply(
    "Hola, muchas gracias por compartir esta información tan interesante con todos nosotros.",
    { ...DEFAULT_SETTINGS, allowedLanguages: ["en"], shortTextExempt: false },
  );
  assert.equal(result.language, "es");
  assert.equal(result.fold, true);
});

test("keeps allowed and short replies visible", () => {
  const allowed = shouldFoldReply(
    "This is a sufficiently long English reply that should remain visible.",
    DEFAULT_SETTINGS,
  );
  const short = shouldFoldReply("Hola amigo", {
    ...DEFAULT_SETTINGS,
    allowedLanguages: ["en"],
  });
  assert.equal(allowed.fold, false);
  assert.equal(short.fold, false);
});

test("folds short Chinese posts when the short-text exception is disabled", () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    allowedLanguages: ["en"],
    shortTextExempt: false,
  };

  for (const text of ["来\n关注了", "呵呵，不信", "不信"]) {
    const result = shouldFoldReply(text, settings);
    assert.equal(result.language, "zh");
    assert.equal(result.reliable, true);
    assert.equal(result.source, "script");
    assert.equal(result.fold, true);
  }
});

test("uses script fallback for short Japanese and Korean text", () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    allowedLanguages: ["en"],
    shortTextExempt: false,
  };

  assert.deepEqual(
    { language: shouldFoldReply("ムリ", settings).language, fold: shouldFoldReply("ムリ", settings).fold },
    { language: "ja", fold: true },
  );
  assert.deepEqual(
    { language: shouldFoldReply("안돼", settings).language, fold: shouldFoldReply("안돼", settings).fold },
    { language: "ko", fold: true },
  );
});

test("still respects the enabled short-text exception", () => {
  const result = shouldFoldReply("不信", {
    ...DEFAULT_SETTINGS,
    allowedLanguages: ["en"],
    shortTextExempt: true,
  });
  assert.equal(result.fold, false);
});
