"use client";

import {
  Activity,
  BarChart3,
  Bot,
  Brain,
  Cpu,
  Grid3X3,
  Layers,
  Network,
  ScanEye,
  Sliders,
  Sparkles,
  Wand2,
} from "lucide-react";

export type TechIconKey =
  | "python"
  | "pandas"
  | "sqlite"
  | "duckdb"
  | "polars"
  | "sklearn"
  | "xgboost"
  | "lightgbm"
  | "catboost"
  | "optuna"
  | "shap"
  | "oof"
  | "tabular-dl"
  | "opencv"
  | "canny"
  | "hog"
  | "pytorch"
  | "vit"
  | "transformer"
  | "rag"
  | "lora"
  | "agents"
  | "fastapi"
  | "docker"
  | "huggingface"
  | "mlops";

export function TechBrandIcon({ icon }: { icon: TechIconKey }) {
  switch (icon) {
    case "python":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            fill="#3776AB"
            d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H6s-3-.3-3 4.2 2.6 4.4 2.6 4.4h1.6v-2.1s-.1-2.6 2.6-2.6h4.4s2.5 0 2.5-2.4V4.5S17.1 2 11.9 2zm-2.4 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"
          />
          <path
            fill="#FFD43B"
            d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s3 .3 3-4.2-2.6-4.4-2.6-4.4h-1.6V11s.1 2.6-2.6 2.6H9.8s-2.5 0-2.5 2.4v3.5S6.9 22 12.1 22zm2.4-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"
          />
        </svg>
      );
    case "pandas":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="6" y="3" width="2.4" height="5.5" rx="0.6" fill="#4B5563" />
          <rect x="6" y="10" width="2.4" height="2.4" rx="0.6" fill="#E70488" />
          <rect x="6" y="14" width="2.4" height="7" rx="0.6" fill="#4B5563" />
          <rect x="11" y="2" width="2.4" height="10" rx="0.6" fill="#150458" className="dark:fill-indigo-300" />
          <rect x="15.8" y="4" width="2.4" height="5.5" rx="0.6" fill="#4B5563" />
          <rect x="15.8" y="11" width="2.4" height="2.4" rx="0.6" fill="#FFCA00" />
          <rect x="15.8" y="15" width="2.4" height="6" rx="0.6" fill="#4B5563" />
        </svg>
      );
    case "sqlite":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#0F80CC" />
          <path
            d="M17.5 6.5c-3.2 1.2-6.4 4.5-8.2 9.5l1.7.8c1.7-4.1 4.1-7 6.8-8.4-.3 1.4-1.2 3.1-2.5 4.4l1.1 1.1c2-2 2.9-4.9 2.3-7.4h-1.2z"
            fill="#FFFFFF"
          />
          <circle cx="8" cy="16.8" r="1.4" fill="#90D4F7" />
        </svg>
      );
    case "duckdb":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#FFF000" />
          <circle cx="9.2" cy="12" r="4.3" fill="#111111" />
          <rect x="14.5" y="10.2" width="4.4" height="3.6" rx="1.8" fill="#111111" />
        </svg>
      );
    case "polars":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#0F172A" />
          <path d="M7 16.5L10.5 7.5H13L9.5 16.5H7Z" fill="#38BDF8" />
          <path d="M11.5 16.5L15 7.5H17.5L14 16.5H11.5Z" fill="#E2E8F0" />
        </svg>
      );
    case "sklearn":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="9.5" cy="12.5" r="6.5" fill="#F89939" />
          <circle cx="15.5" cy="10.5" r="5" fill="#3499CD" fillOpacity="0.92" />
        </svg>
      );
    case "xgboost":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#0EA5E9" />
          <path
            d="M7.5 7.5L16.5 16.5M16.5 7.5L7.5 16.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="12" cy="5.5" r="1.3" fill="#BAE6FD" />
        </svg>
      );
    case "lightgbm":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#16A34A" />
          <path d="M13.2 5.5L7.8 13H12L10.8 18.5L16.2 11H12L13.2 5.5Z" fill="#FEF08A" />
        </svg>
      );
    case "catboost":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#FFCC00" />
          <path d="M6.5 9.5L8.2 5.8L10.5 8.5H13.5L15.8 5.8L17.5 9.5V15.5C17.5 17 15.2 18.2 12 18.2C8.8 18.2 6.5 17 6.5 15.5V9.5Z" fill="#18181B" />
          <circle cx="10" cy="12.5" r="1" fill="#FFCC00" />
          <circle cx="14" cy="12.5" r="1" fill="#FFCC00" />
        </svg>
      );
    case "optuna":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#2563EB" />
          <circle cx="12" cy="12" r="5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="16.5" cy="7.5" r="1.8" fill="#93C5FD" />
        </svg>
      );
    case "opencv":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="7.2" r="3.4" fill="none" stroke="#EF4444" strokeWidth="2.4" />
          <circle cx="7.4" cy="15.2" r="3.4" fill="none" stroke="#22C55E" strokeWidth="2.4" />
          <circle cx="16.6" cy="15.2" r="3.4" fill="none" stroke="#3B82F6" strokeWidth="2.4" />
        </svg>
      );
    case "pytorch":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M16.9 7.8a6.8 6.8 0 1 1-9.6 0l4.8-4.8v2.7L9.3 8.5a4.8 4.8 0 1 0 6.8 0l.8-.7z"
            fill="#EE4C2C"
          />
          <circle cx="14.6" cy="5.6" r="1.3" fill="#EE4C2C" />
        </svg>
      );
    case "fastapi":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="9.8" fill="#009688" />
          <path d="M13 5.5L7.8 13h4.1l-1 5.5L16.2 11h-4.1l.9-5.5z" fill="#FFFFFF" />
        </svg>
      );
    case "docker":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="6.5" y="7" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="9.6" y="7" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="12.7" y="7" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="9.6" y="4.2" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="3.4" y="9.8" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="6.5" y="9.8" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="9.6" y="9.8" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <rect x="12.7" y="9.8" width="2.5" height="2.3" rx="0.3" fill="#2496ED" />
          <path
            d="M2.5 13.2h15.2c1.2 0 2.4-.5 3.1-1.5.5.8.5 2-.2 2.8-.6.7-1.5 1-2.3 1.1-1.3 2.7-4.4 4.4-8.4 4.4-4.7 0-7.7-2.6-7.4-6.8z"
            fill="#2496ED"
          />
        </svg>
      );
    case "huggingface":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#FFD21E" />
          <circle cx="9" cy="10.2" r="1.2" fill="#1F2937" />
          <circle cx="15" cy="10.2" r="1.2" fill="#1F2937" />
          <path d="M8.5 14.2c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2" fill="none" stroke="#1F2937" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "shap":
      return <BarChart3 className="h-3.5 w-3.5 shrink-0 text-pink-500" />;
    case "oof":
      return <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-500" />;
    case "tabular-dl":
      return <Network className="h-3.5 w-3.5 shrink-0 text-indigo-500" />;
    case "canny":
      return <ScanEye className="h-3.5 w-3.5 shrink-0 text-cyan-500" />;
    case "hog":
      return <Grid3X3 className="h-3.5 w-3.5 shrink-0 text-amber-500" />;
    case "vit":
      return <Cpu className="h-3.5 w-3.5 shrink-0 text-violet-500" />;
    case "transformer":
      return <Brain className="h-3.5 w-3.5 shrink-0 text-emerald-500" />;
    case "rag":
      return <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-500" />;
    case "lora":
      return <Sliders className="h-3.5 w-3.5 shrink-0 text-amber-500" />;
    case "agents":
      return <Bot className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />;
    case "mlops":
      return <Activity className="h-3.5 w-3.5 shrink-0 text-teal-500" />;
    default:
      return <Wand2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />;
  }
}
