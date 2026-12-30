import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Kurikulum 57 Minggu Data Science & AI',
  description: 'Urutan belajar 15 bulan (57 pertemuan) dari nol Python sampai Machine Learning, CV, Deep Learning, LLM, dan MLOps lengkap dengan 285 kuis instan.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/kurikulum' },
  openGraph: { title: 'Kurikulum 57 Minggu Data Science & AI | ZAA\'DS', description: 'Urutan belajar 15 bulan (57 pertemuan) dari nol Python sampai Machine Learning, CV, Deep Learning, LLM, dan MLOps lengkap dengan 285 kuis instan.', url: 'https://zaa-ds.vercel.app/kurikulum' },
};

import { getAllMeetings, getMonths } from "@/lib/content";
import { CurriculumClient } from "@/components/CurriculumClient";

export default function KurikulumPage() {
  const months = getMonths();
  const meetings = getAllMeetings();
  return <CurriculumClient months={months} meetings={meetings} />;
}
