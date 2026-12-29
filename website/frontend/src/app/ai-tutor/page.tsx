import { AiAssistantPanel } from "@/components/AiAssistantPanel";

export default function AiTutorPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">AI Tutor Global OVHcloud AI Endpoints (Gratis)</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Terhubung penuh ke Knowledge Base lokal (57 pertemuan, 35 notebook, 30+ dokumen, SQL, Big Data, Algoritma, dan MLOps) dengan rotasi otomatis 6 model gratis.
        </p>
      </div>
      <AiAssistantPanel
        title="AI Tutor Global & Penulis Kode (Full Knowledge Base)"
        activeContext={{ page: "Global AI Tutor (Seluruh Kurikulum 1 Tahun + AI/ML Full Maxing)" }}
        quickPrompts={[
          { label: "Rancang jadwal belajar minggu ini", prompt: "Saya baru mulai dari nol. Susun jadwal belajar konkret 7 hari untuk Minggu 01 dan Minggu 02 sesuai kurikulum repositori ini.", mode: "guide" },
          { label: "Bandingkan XGBoost, LightGBM, dan CatBoost", prompt: "Jelaskan perbedaan arsitektur XGBoost, LightGBM, dan CatBoost lalu beri contoh kode perbandingan CV 5 fold.", mode: "code" },
          { label: "Panduan deploy model ke Hugging Face Spaces", prompt: "Jelaskan langkah lengkap deploy model churn saya ke Hugging Face Spaces memakai Gradio atau Docker FastAPI.", mode: "guide" },
          { label: "Strategi menang ARA ITS 8.0", prompt: "Ringkas aturan skor ARA ITS 8.0 dan cara menghindari data leakage serta overfit Public Leaderboard.", mode: "guide" },
        ]}
      />
    </div>
  );
}
