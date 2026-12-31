"use client";

import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import {
  applySiteLanguage,
  getStoredLang,
  LANG_BUSY_EVENT,
  LANG_CHANGE_EVENT,
  SiteLang,
} from "@/lib/i18n-translator";

interface LanguageSwitcherProps {
  compact?: boolean;
  onAccent?: boolean;
}

/** Tombol pengalih bahasa ringkas (ID / EN + ikon terjemahan 文A) dengan animasi halus & terjemahan penuh */
export function LanguageSwitcher({ compact = false, onAccent = false }: LanguageSwitcherProps) {
  const [lang, setLang] = useState<SiteLang>("id");
  const [animating, setAnimating] = useState(false);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    const initial = getStoredLang();
    setLang(initial);
    if (initial === "en") {
      applySiteLanguage("en");
    }

    const onChange = () => setLang(getStoredLang());
    const onBusy = (e: Event) => {
      const detail = (e as CustomEvent<{ busy?: boolean }>).detail;
      setTranslating(Boolean(detail?.busy));
    };
    window.addEventListener(LANG_CHANGE_EVENT, onChange);
    window.addEventListener(LANG_BUSY_EVENT, onBusy);
    return () => {
      window.removeEventListener(LANG_CHANGE_EVENT, onChange);
      window.removeEventListener(LANG_BUSY_EVENT, onBusy);
    };
  }, []);

  const toggleLanguage = () => {
    const next: SiteLang = lang === "id" ? "en" : "id";
    setAnimating(true);
    setLang(next);
    applySiteLanguage(next);
    window.setTimeout(() => setAnimating(false), 450);
  };

  const showSweep = animating || translating;

  return (
    <>
      {showSweep && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-0.5 overflow-hidden bg-transparent"
        >
          <div className="zaa-lang-bar h-full w-1/2 bg-[var(--accent)]" />
        </div>
      )}

      <button
        type="button"
        data-no-translate="true"
        onClick={toggleLanguage}
        aria-label={lang === "id" ? "Switch website language to English" : "Ubah bahasa website ke Indonesia"}
        title={lang === "id" ? "Bahasa Indonesia — klik untuk English (EN)" : "English — click for Bahasa Indonesia (ID)"}
        className={`group inline-flex items-center gap-1.5 rounded-lg border text-xs font-bold tracking-wide shadow-2xs transition-all duration-200 active:scale-95 cursor-pointer ${
          onAccent
            ? "border-white/25 bg-white/12 text-white hover:border-white/60 hover:bg-white/20"
            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        } ${compact ? "h-8 px-2" : "h-9 px-2.5 sm:h-10 sm:px-3.5"}`}
      >
        <span
          key={lang}
          className={`zaa-lang-flip inline-block min-w-[18px] text-center font-mono font-extrabold uppercase ${
            compact ? "text-[11px]" : "text-xs sm:text-[13px]"
          }`}
        >
          {lang.toUpperCase()}
        </span>
        <Languages
          className={`shrink-0 transition-all duration-300 ${
            onAccent
              ? "text-white/85 group-hover:text-white"
              : "text-[var(--text-secondary)] group-hover:text-[var(--accent)]"
          } ${compact ? "h-3.5 w-3.5" : "h-4 w-4"} ${
            showSweep ? "scale-110 -rotate-12 text-[var(--accent)]" : "scale-100 rotate-0"
          }`}
        />
      </button>
    </>
  );
}
