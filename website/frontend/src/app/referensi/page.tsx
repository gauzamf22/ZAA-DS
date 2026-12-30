import type { Metadata } from "next";

export const metadata: Metadata = {
  title: '55 Repositori GitHub Open Source Data Science & AI',
  description: 'Kurasi 55 repositori GitHub terbaik untuk belajar Data Science, Machine Learning, Computer Vision, Deep Learning, dan LLM.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/referensi' },
  openGraph: { title: '55 Repositori GitHub Open Source Data Science & AI | ZAA\'DS', description: 'Kurasi 55 repositori GitHub terbaik untuk belajar Data Science, Machine Learning, Computer Vision, Deep Learning, dan LLM.', url: 'https://zaa-ds.vercel.app/referensi' },
};

import { getSharedJson } from "@/lib/content";
import { ReferensiClient, type GitHubRepoEntry } from "@/components/ReferensiClient";

export default function ReferensiPage() {
  const data = getSharedJson<{ repos: GitHubRepoEntry[] }>("github-ai-ml-catalog.json");
  return <ReferensiClient repos={data.repos} />;
}
