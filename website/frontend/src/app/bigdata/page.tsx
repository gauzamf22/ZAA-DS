import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Big Data Parquet, Polars, DuckDB & GPU Tuning',
  description: 'Panduan eksperimen format Parquet ZSTD, perbandingan kecepatan Polars vs Pandas, DuckDB OLAP jutaan baris, dan optimasi GPU RTX.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/bigdata' },
  openGraph: { title: 'Big Data Parquet, Polars, DuckDB & GPU Tuning | ZAA\'DS', description: 'Panduan eksperimen format Parquet ZSTD, perbandingan kecepatan Polars vs Pandas, DuckDB OLAP jutaan baris, dan optimasi GPU RTX.', url: 'https://zaa-ds.vercel.app/bigdata' },
};

import { getSharedJson } from "@/lib/content";
import { BigDataHub, type BigDataModule } from "@/components/BigDataHub";

export default function BigDataPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    architecture_mermaid: string;
    modules: BigDataModule[];
  }>("bigdata-guides.json");
  return (
    <BigDataHub
      title={data.title}
      subtitle={data.subtitle}
      architectureMermaid={data.architecture_mermaid}
      modules={data.modules}
    />
  );
}
