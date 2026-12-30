import type { Metadata } from "next";

export const metadata: Metadata = {
  title: '14 Algoritma ML/DL & Kamus Rumus Statistika KaTeX',
  description: 'Ensiklopedia visual algoritma (Linear, XGBoost, LightGBM, CatBoost, Tabular DL, CNN, Transformer) & rumus statistika KaTeX dipetakan ke sintaks Python.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/algoritma' },
  openGraph: { title: '14 Algoritma ML/DL & Kamus Rumus Statistika KaTeX | ZAA\'DS', description: 'Ensiklopedia visual algoritma (Linear, XGBoost, LightGBM, CatBoost, Tabular DL, CNN, Transformer) & rumus statistika KaTeX dipetakan ke sintaks Python.', url: 'https://zaa-ds.vercel.app/algoritma' },
};

import { getSharedJson } from "@/lib/content";
import { AlgorithmExplorer, type AlgorithmEntry } from "@/components/AlgorithmExplorer";

export default function AlgoritmaPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    categories: string[];
    algorithms: AlgorithmEntry[];
  }>("algorithms-catalog.json");
  return (
    <AlgorithmExplorer
      title={data.title}
      subtitle={data.subtitle}
      categories={data.categories}
      algorithms={data.algorithms}
    />
  );
}
