import { getCopy } from "./lib/i18n.js";
import { languageName } from "./lib/languages.js";
import { shouldFoldReply } from "./lib/detection.js";
import { loadSettings, saveSettings, subscribeToSettings } from "./storage.js";

let settings;
let scanTimer;
const folded = new Map();

function postIdentity(article) {
  const time = article.querySelector("time");
  const link = time?.closest('a[href*="/status/"]');
  return link?.getAttribute("href")?.match(/\/status\/(\d+)/)?.[1] ?? "";
}

function postText(article) {
  return article.querySelector('[data-testid="tweetText"]')?.innerText?.trim() ?? "";
}

function restore(article) {
  folded.get(article)?.remove();
  article.style.removeProperty("display");
  article.removeAttribute("data-reply-guard-folded");
  folded.delete(article);
}

function restoreAll() {
  for (const article of [...folded.keys()]) restore(article);
}

function makeButton(label, handler) {
  const button = document.createElement("button");
  button.className = "reply-guard-action";
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", handler);
  return button;
}

function foldArticle(article, detection) {
  if (folded.has(article) || article.dataset.replyGuardRevealed === "true") return;

  const copy = getCopy(settings.uiLocale);
  const detectedName = languageName(detection.language, settings.uiLocale);
  const row = document.createElement("div");
  row.className = "reply-guard-fold-row";
  row.setAttribute("role", "status");

  const copyWrap = document.createElement("div");
  copyWrap.className = "reply-guard-fold-copy";
  const icon = document.createElement("img");
  icon.alt = "";
  icon.className = "reply-guard-fold-icon";
  icon.src = chrome.runtime.getURL("icons/shield-check.svg");

  const label = document.createElement("span");
  label.className = "reply-guard-fold-label";
  label.textContent = copy.folded(detectedName);
  copyWrap.append(icon, label);

  const confidence = document.createElement("span");
  confidence.className = "reply-guard-confidence";
  confidence.textContent = `${Math.round(detection.confidence * 100)}%`;

  row.append(
    copyWrap,
    confidence,
    makeButton(copy.view, () => {
      article.dataset.replyGuardRevealed = "true";
      restore(article);
    }),
    makeButton(copy.alwaysAllow(detectedName), async () => {
      settings = await saveSettings({
        ...settings,
        allowedLanguages: [...new Set([...settings.allowedLanguages, detection.language])],
      });
      restoreAll();
      scheduleScan();
    }),
  );

  article.before(row);
  article.style.setProperty("display", "none", "important");
  article.dataset.replyGuardFolded = "true";
  folded.set(article, row);
}

function scan() {
  for (const [article, row] of folded) {
    if (!article.isConnected) {
      row.remove();
      folded.delete(article);
    }
  }

  if (!settings?.enabled) {
    restoreAll();
    return;
  }

  for (const article of document.querySelectorAll('article[data-testid="tweet"]')) {
    const identity = postIdentity(article);
    if (identity && article.dataset.replyGuardPostId !== identity) {
      if (folded.has(article)) restore(article);
      article.removeAttribute("data-reply-guard-revealed");
      article.dataset.replyGuardPostId = identity;
    }

    const text = postText(article);
    if (!text) continue;
    const detection = shouldFoldReply(text, settings);
    if (detection.fold) foldArticle(article, detection);
    else if (folded.has(article)) restore(article);
  }
}

function scheduleScan() {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(scan, 180);
}

async function start() {
  settings = await loadSettings();
  subscribeToSettings((next) => {
    settings = next;
    restoreAll();
    document
      .querySelectorAll('[data-reply-guard-revealed="true"]')
      .forEach((article) => article.removeAttribute("data-reply-guard-revealed"));
    scheduleScan();
  });

  new MutationObserver(scheduleScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  globalThis.addEventListener("popstate", scheduleScan);
  scheduleScan();
}

start();
