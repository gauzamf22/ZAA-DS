import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Dataset Hub (35+ Dataset Pemula sampai Lanjut)',
  description: 'Katalog 35+ dataset Kaggle, lokal, kompetisi nasional, latihan Pemula hingga Lanjut, 106 gambar PCD, dan Big Data Parquet lengkap preview tabel.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/datasets' },
  openGraph: { title: 'Dataset Hub (35+ Dataset Pemula sampai Lanjut) | ZAA\'DS', description: 'Katalog 35+ dataset Kaggle, lokal, kompetisi nasional, latihan Pemula hingga Lanjut, 106 gambar PCD, dan Big Data Parquet lengkap preview tabel.', url: 'https://zaa-ds.vercel.app/datasets' },
};

import { getSharedJson } from "@/lib/content";
import { DatasetHub, type DatasetEntry } from "@/components/DatasetHub";

export default function DatasetsPage() {
  const data = getSharedJson<{ datasets: DatasetEntry[] }>("datasets-catalog.json");
  return <DatasetHub datasets={data.datasets} />;
}
