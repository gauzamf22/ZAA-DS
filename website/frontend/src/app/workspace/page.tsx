import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Workspace Pribadi & Buat Notebook Baru',
  description: 'Buat folder proyek baru, pilih 5 template notebook .ipynb siap pakai (ML, EDA, PCD, DL PyTorch), dan jalankan skrip Python/SQL sendiri.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/workspace' },
  openGraph: { title: 'Workspace Pribadi & Buat Notebook Baru | ZAA\'DS', description: 'Buat folder proyek baru, pilih 5 template notebook .ipynb siap pakai (ML, EDA, PCD, DL PyTorch), dan jalankan skrip Python/SQL sendiri.', url: 'https://zaa-ds.vercel.app/workspace' },
};

import { getSharedJson } from "@/lib/content";
import { WorkspaceHub } from "@/components/WorkspaceHub";

export default function WorkspacePage() {
  const dsCatalog = getSharedJson<{ datasets: Array<{ id: string; title: string; path: string; format: string; rows?: number }> }>("datasets-catalog.json");
  return <WorkspaceHub datasets={dsCatalog.datasets || []} />;
}
