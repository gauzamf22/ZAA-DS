import { notFound } from "next/navigation";
import { getAllMeetings, getMeetingDetail, getMeetingQuiz } from "@/lib/content";
import { MeetingDetailClient } from "@/components/MeetingDetailClient";

export function generateStaticParams() {
  return getAllMeetings().map((m) => ({ slug: m.slug }));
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
