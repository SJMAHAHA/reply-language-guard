import { DEFAULT_SETTINGS, normalizeSettings } from "./lib/settings.js";

const STORAGE_KEY = "replyLanguageGuardSettings";

function hasChromeStorage() {
  return Boolean(globalThis.chrome?.storage?.sync);
}

export async function loadSettings() {
  if (hasChromeStorage()) {
    const result = await chrome.storage.sync.get(STORAGE_KEY);
    return normalizeSettings(result[STORAGE_KEY]);
  }

  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  const normalized = normalizeSettings(settings);
  if (hasChromeStorage()) {
    await chrome.storage.sync.set({ [STORAGE_KEY]: normalized });
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    globalThis.dispatchEvent(new CustomEvent("reply-guard-storage", { detail: normalized }));
  }
  return normalized;
}

export function subscribeToSettings(listener) {
  if (hasChromeStorage()) {
    const handler = (changes, area) => {
      if (area === "sync" && changes[STORAGE_KEY]) {
        listener(normalizeSettings(changes[STORAGE_KEY].newValue));
      }
    };
    chrome.storage.onChanged.addListener(handler);
    return () => chrome.storage.onChanged.removeListener(handler);
  }

  const handler = (event) => listener(normalizeSettings(event.detail));
  globalThis.addEventListener("reply-guard-storage", handler);
  return () => globalThis.removeEventListener("reply-guard-storage", handler);
}

export { STORAGE_KEY };
