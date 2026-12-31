"use client";

import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import {
  applySiteLanguage,
  getStoredLang,
  LANG_CHANGE_EVENT,
  SiteLang,
} from "@/lib/i18n-translator";

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const [lang, setLang] = useState<SiteLang>("id");
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const initial = getStoredLang();
    setLang(initial);
    if (initial === "en") {
      applySiteLanguage("en");
    }

    const onChange = () => setLang(getStoredLang());
    window.addEventListener(LANG_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(LANG_CHANGE_EVENT, onChange);
  }, []);

  const toggleLanguage = (next: SiteLang) => {
    if (next === lang) return;
    setAnimating(true);
    setLang(next);
    applySiteLanguage(next);
    window.setTimeout(() => setAnimating(false), 450);
  };

  return (
    <>
      {/* Animasi garis transisi halus saat mengganti bahasa ID <-> EN */}
      {animating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent"
        >
          <div className="zaa-lang-bar h-full w-1/2 bg-[var(--accent)]" />
        </div>
      )}

      <div
        data-no-translate="true"
        role="group"
        aria-label="Language switcher Indonesia / English"
        title={lang === "id" ? "Switch website language to English" : "Ubah bahasa website ke Indonesia"}
        className={`relative inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 transition-colors hover:border-[var(--accent)] ${
          compact ? "h-8" : "h-9"
        }`}
      >
        <Globe
          className={`mx-1.5 hidden h-3.5 w-3.5 shrink-0 text-[var(--accent)] transition-transform duration-300 sm:block ${
            animating ? "rotate-180 scale-110" : "rotate-0"
          }`}
        />

        <div className="relative grid grid-cols-2 items-center">
          {/* Sliding active capsule */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-md bg-[var(--accent)] shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              lang === "en" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          <button
            type="button"
            onClick={() => toggleLanguage("id")}
            className={`relative z-10 px-2 py-1 text-[11px] font-bold tracking-wide transition-colors duration-200 cursor-pointer ${
              lang === "id" ? "text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => toggleLanguage("en")}
            className={`relative z-10 px-2 py-1 text-[11px] font-bold tracking-wide transition-colors duration-200 cursor-pointer ${
              lang === "en" ? "text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </>
  );
}
