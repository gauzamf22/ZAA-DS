import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'MLOps, Packaging Model, FastAPI, Docker & Drift',
  description: 'Cara mengemas model joblib dan ONNX, membungkus API FastAPI & Docker, CI/CD, pemantauan PSI drift, serta deploy cloud.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/mlops' },
  openGraph: { title: 'MLOps, Packaging Model, FastAPI, Docker & Drift | ZAA\'DS', description: 'Cara mengemas model joblib dan ONNX, membungkus API FastAPI & Docker, CI/CD, pemantauan PSI drift, serta deploy cloud.', url: 'https://zaa-ds.vercel.app/mlops' },
};

import { getSharedJson } from "@/lib/content";
import { MlopsHub, type MlopsModule } from "@/components/MlopsHub";

export default function MlopsPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    architecture_mermaid: string;
    modules: MlopsModule[];
  }>("mlops-guides.json");
  return (
    <MlopsHub
      title={data.title}
      subtitle={data.subtitle}
      architectureMermaid={data.architecture_mermaid}
      modules={data.modules}
    />
  );
}
