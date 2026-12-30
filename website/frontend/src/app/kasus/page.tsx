import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Kompetisi Nasional (Satria Data, Arkavidia, JOINTS, GEMASTIK) & 12 Studi Kasus',
  description: 'Arsip soal, dataset Railway siap run, pembahasan metodologi pemenang Satria Data BDC 2026 E-Waste, Arkavidia Datavidia, JOINTS UGM, GEMASTIK, 12 studi kasus, dan 40+ soal interview.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/kasus' },
  openGraph: { title: 'Kompetisi Nasional & 12 Studi Kasus | ZAA\'DS', description: 'Arsip soal, dataset Railway siap run, pembahasan metodologi pemenang Satria Data BDC 2026 E-Waste, Arkavidia Datavidia, JOINTS UGM, GEMASTIK, 12 studi kasus, dan 40+ soal interview.', url: 'https://zaa-ds.vercel.app/kasus' },
};

import { getDocContent, getSharedJson } from "@/lib/content";
import { CompetitionArena } from "@/components/CompetitionArena";

export default function KasusPage() {
  const data = getSharedJson<{ competitions: never[]; cases: never[] }>("case-studies.json");
  const interviewDoc = getDocContent(["14-interview-prep"]);
  return (
    <CompetitionArena
      competitions={data.competitions}
      cases={data.cases}
      interviewMarkdown={interviewDoc?.markdown || ""}
    />
  );
}
