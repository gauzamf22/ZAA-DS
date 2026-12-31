import type { Metadata } from "next";

export const metadata: Metadata = {
  title: '100+++ Referensi Open Source GitHub, Scraping, Hugging Face & Kaggle',
  description: 'Kurasi 125+ sumber open source termasuk 100+ repositori GitHub (Data Science, Web & GitHub Scraping, CV, LLM), Hugging Face, dan kompetisi Kaggle Indonesia.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/referensi' },
  openGraph: { title: '100+++ Referensi Open Source GitHub, Scraping, Hugging Face & Kaggle | ZAA\'DS', description: 'Kurasi 125+ sumber open source termasuk 100+ repositori GitHub (Data Science, Web & GitHub Scraping, CV, LLM), Hugging Face, dan kompetisi Kaggle Indonesia.', url: 'https://zaa-ds.vercel.app/referensi' },
};

import { getSharedJson } from "@/lib/content";
import { ReferensiClient, type GitHubRepoEntry } from "@/components/ReferensiClient";

export default function ReferensiPage() {
  const data = getSharedJson<{ repos: GitHubRepoEntry[] }>("github-ai-ml-catalog.json");
  return <ReferensiClient repos={data.repos} />;
}
