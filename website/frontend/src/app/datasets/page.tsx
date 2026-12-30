import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Dataset Hub (21 Dataset Nyata & Ringan)',
  description: 'Katalog 21 dataset Kaggle, lokal, Lomba DS, 106 gambar ringan PCD/Digit, dan Big Data Parquet lengkap preview tabel serta profil kolom.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/datasets' },
  openGraph: { title: 'Dataset Hub (21 Dataset Nyata & Ringan) | ZAA\'DS', description: 'Katalog 21 dataset Kaggle, lokal, Lomba DS, 106 gambar ringan PCD/Digit, dan Big Data Parquet lengkap preview tabel serta profil kolom.', url: 'https://zaa-ds.vercel.app/datasets' },
};

import { getSharedJson } from "@/lib/content";
import { DatasetHub, type DatasetEntry } from "@/components/DatasetHub";

export default function DatasetsPage() {
  const data = getSharedJson<{ datasets: DatasetEntry[] }>("datasets-catalog.json");
  return <DatasetHub datasets={data.datasets} />;
}
