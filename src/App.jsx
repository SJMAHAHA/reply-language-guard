import { useEffect, useMemo, useState } from "react";
import { IconChevronDown, IconHelpCircle, IconShieldCheck } from "@tabler/icons-react";
import { UI_LOCALES, getCopy } from "./lib/i18n.js";
import { DETECTABLE_LANGUAGES, languageName } from "./lib/languages.js";
import { DEFAULT_SETTINGS } from "./lib/settings.js";
import { loadSettings, saveSettings } from "./storage.js";

function Switch({ checked, label, onChange }) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span />
    </button>
  );
}

export function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [languagesExpanded, setLanguagesExpanded] = useState(false);
  const copy = useMemo(() => getCopy(settings.uiLocale), [settings.uiLocale]);

  useEffect(() => {
    loadSettings().then((value) => {
      setSettings(value);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = settings.uiLocale;
  }, [settings.uiLocale]);

  async function update(patch) {
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  }

  function toggleAllowed(language) {
    const exists = settings.allowedLanguages.includes(language);
    const next = exists
      ? settings.allowedLanguages.filter((item) => item !== language)
      : [...settings.allowedLanguages, language];
    if (!next.length) return;
    update({ allowedLanguages: next });
  }

  return (
    <main className={`popup ${ready ? "is-ready" : ""}`}>
      <header className="hero">
        <div className="hero-title-row">
          <div className="brand-lockup">
            <IconShieldCheck aria-hidden="true" size={28} stroke={1.9} />
            <h1>{copy.appName}</h1>
          </div>
          <span className={`status ${settings.enabled ? "is-on" : ""}`}>
            {settings.enabled ? copy.enabled : copy.disabled}
          </span>
        </div>
        <p>{copy.intro}</p>
        <p className="privacy-note">{copy.privacy}</p>
      </header>

      <section className="setting-card protection-row">
        <h2>{copy.protection}</h2>
        <Switch
          checked={settings.enabled}
          label={copy.protection}
          onChange={(enabled) => update({ enabled })}
        />
      </section>

      <section className="setting-card">
        <label className="field-label" htmlFor="ui-locale">
          {copy.uiLanguage}
        </label>
        <div className="select-wrap">
          <select
            id="ui-locale"
            onChange={(event) => update({ uiLocale: event.target.value })}
            value={settings.uiLocale}
          >
            {UI_LOCALES.map((locale) => (
              <option key={locale.code} value={locale.code}>{locale.label}</option>
            ))}
          </select>
          <IconChevronDown aria-hidden="true" size={18} stroke={1.8} />
        </div>
      </section>

      <section className="setting-card">
        <div className="section-heading-row">
          <h2>{copy.allowedLanguages}</h2>
          <button
            className="manage-button"
            onClick={() => setLanguagesExpanded((value) => !value)}
            type="button"
          >
            {languagesExpanded ? copy.done : copy.manage}
          </button>
        </div>
        {!languagesExpanded && (
          <div className="selected-languages">
            {settings.allowedLanguages.map((language) => (
              <span className="language-chip" key={language}>
                {languageName(language, settings.uiLocale)}
              </span>
            ))}
          </div>
        )}
        {languagesExpanded && (
          <div className="language-grid">
            {DETECTABLE_LANGUAGES.map((language) => (
              <label className="check-row" key={language}>
                <input
                  checked={settings.allowedLanguages.includes(language)}
                  onChange={() => toggleAllowed(language)}
                  type="checkbox"
                />
                <span>{languageName(language, settings.uiLocale)}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="setting-card">
        <label className="field-label label-with-help" htmlFor="confidence">
          <span>{copy.confidence}</span>
          <span className="help" title={copy.confidence}>
            <IconHelpCircle aria-hidden="true" size={17} stroke={1.7} />
          </span>
        </label>
        <div className="select-wrap">
          <select
            id="confidence"
            onChange={(event) => update({ confidenceThreshold: Number(event.target.value) })}
            value={settings.confidenceThreshold}
          >
            {[0.75, 0.8, 0.9, 0.95].map((value) => (
              <option key={value} value={value}>
                {Math.round(value * 100)}%{value === 0.9 ? ` (${copy.recommended})` : ""}
              </option>
            ))}
          </select>
          <IconChevronDown aria-hidden="true" size={18} stroke={1.8} />
        </div>
      </section>

      <section className="setting-card short-row">
        <div>
          <h2>{copy.shortText}</h2>
          <p>{copy.shortTextHelp(settings.shortTextLength)}</p>
        </div>
        <Switch
          checked={settings.shortTextExempt}
          label={copy.shortText}
          onChange={(shortTextExempt) => update({ shortTextExempt })}
        />
      </section>

      <footer>{copy.localFooter}</footer>
    </main>
  );
}
