import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllMeetings, getMeetingDetail, getMeetingQuiz } from "@/lib/content";
import { MeetingDetailClient } from "@/components/MeetingDetailClient";

export function generateStaticParams() {
  return getAllMeetings().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = getMeetingDetail(slug);
  if (!m) return { title: "Pertemuan Kurikulum" };
  return {
    title: `${m.title} (${m.tema})`,
    description: `Materi lengkap ${m.title}: ${m.tema}. Dilengkapi checklist praktik, notebook interaktif, dan 5 soal kuis pilihan ganda instan di ZAA'DS.`,
    alternates: { canonical: `https://zaa-ds.vercel.app/kurikulum/${slug}` },
    openGraph: {
      title: `${m.title} | ZAA'DS`,
      description: `Materi lengkap ${m.title}: ${m.tema}.`,
      url: `https://zaa-ds.vercel.app/kurikulum/${slug}`,
    },
  };
}

export default async function MeetingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meeting = getMeetingDetail(slug);
  if (!meeting) notFound();

  const all = getAllMeetings();
  const idx = all.findIndex((m) => m.slug === slug);
  const prevSlug = idx > 0 ? all[idx - 1].slug : undefined;
  const nextSlug = idx >= 0 && idx < all.length - 1 ? all[idx + 1].slug : undefined;
  const quiz = getMeetingQuiz(slug);

  return <MeetingDetailClient meeting={meeting} quiz={quiz} prevSlug={prevSlug} nextSlug={nextSlug} />;
}
