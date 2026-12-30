import type { Metadata } from "next";

export const metadata: Metadata = {
  title: '92 Referensi Open Source GitHub, Hugging Face & Kaggle',
  description: 'Kurasi 92 sumber belajar open source Data Science, AI, CV, LLM, serta arsip kompetisi Satria Data, GEMASTIK, Arkavidia, dan JOINTS UGM.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/referensi' },
  openGraph: { title: '92 Referensi Open Source GitHub, Hugging Face & Kaggle | ZAA\'DS', description: 'Kurasi 92 sumber belajar open source Data Science, AI, CV, LLM, serta arsip kompetisi Satria Data, GEMASTIK, Arkavidia, dan JOINTS UGM.', url: 'https://zaa-ds.vercel.app/referensi' },
};

import { getSharedJson } from "@/lib/content";
import { ReferensiClient, type GitHubRepoEntry } from "@/components/ReferensiClient";

export default function ReferensiPage() {
  const data = getSharedJson<{ repos: GitHubRepoEntry[] }>("github-ai-ml-catalog.json");
  return <ReferensiClient repos={data.repos} />;
}
