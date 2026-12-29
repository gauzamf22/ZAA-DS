import { AiAssistantPanel } from "@/components/AiAssistantPanel";

export default function AiTutorPage() {
  return (
    <div className="space-y-3">
      <AiAssistantPanel
        title="AI Tutor OVHcloud"
        fullPage
        activeContext={{ page: "global-ai-tutor" }}
        quickPrompts={[
          { label: "Rancang jadwal belajar minggu ini", prompt: "Saya baru mulai dari nol. Susun jadwal belajar konkret 7 hari untuk Minggu 01 dan Minggu 02 sesuai kurikulum repositori ini.", mode: "guide" },
          { label: "Bandingkan XGBoost, LightGBM, dan CatBoost", prompt: "Jelaskan perbedaan arsitektur XGBoost, LightGBM, dan CatBoost lalu beri contoh kode perbandingan CV 5 fold.", mode: "code" },
          { label: "Panduan deploy model ML gratis", prompt: "Jelaskan langkah lengkap deploy model klasifikasi churn saya dengan FastAPI dan Docker.", mode: "guide" },
          { label: "Strategi menang ARA ITS 8.0", prompt: "Ringkas aturan skor ARA ITS 8.0 dan cara menghindari data leakage serta overfit Public Leaderboard.", mode: "guide" },
        ]}
      />
    </div>
  );
}
