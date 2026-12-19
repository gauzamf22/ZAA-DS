# Flow Data Science, CRISP DM, dan Alur ARA

Dokumen ini menjelaskan kerangka kerja yang dipakai di semua notebook. Kerangka ini mencegah pekerjaan berubah menjadi "langsung buka Kaggle lalu tuning". Setiap keputusan harus punya alasan.

## Apa Itu CRISP DM

CRISP DM adalah singkatan dari Cross Industry Standard Process for Data Mining. Ini adalah siklus kerja standar untuk proyek data science yang terdiri dari enam fase: Business Understanding, Data Understanding, Data Preparation, Modeling, Evaluation, dan Deployment. Fase terakhir tidak selalu berarti server produksi; bisa berupa laporan, dashboard, atau keputusan bisnis.

## Analogi

CRISP DM seperti membangun rumah. Fase bisnis adalah memahami kebutuhan penghuni. Fase data adalah survei tanah dan bahan. Fase persiapan adalah membersihkan lahan dan menyiapkan pondasi. Fase modeling adalah membangun struktur. Fase evaluasi adalah memeriksa apakah rumah layak huni. Fase deployment adalah menyerahkan kunci dan memastikan rumah tetap dirawat.

## Enam Fase CRISP DM

```mermaid
flowchart LR
    A[Business Understanding] --> B[Data Understanding]
    B --> C[Data Preparation]
    C --> D[Modeling]
    D --> E[Evaluation]
    E --> F[Deployment]
    E -- perlu perbaikan --> C
    F -- monitoring --> A
```

1. Business Understanding: rumuskan masalah, target, metrik sukses, batasan biaya, dan siapa pengambil keputusan.
2. Data Understanding: inventaris data, kamus kolom, cek missing, duplikat, distribusi, dan kualitas.
3. Data Preparation: cleaning, split, encoding, scaling, feature engineering, dan pipeline.
4. Modeling: pilih baseline, model kandidat, dan eksperimen satu variabel.
5. Evaluation: uji dengan CV, metrik bisnis, error analysis, dan kalibrasi.
6. Deployment: simpan model, buat API atau dashboard, monitoring, dan dokumentasi.

## Flow 8 Fase Data Science

```mermaid
flowchart TD
    A[Pertanyaan bisnis] --> B[Pahami data]
    B --> C[Bersihkan data]
    C --> D[EDA dan visualisasi]
    D --> E[Feature engineering]
    E --> F[Baseline model]
    F --> G[Evaluasi dan error analysis]
    G --> H{Naik CV?}
    H -- belum --> I[Ubah satu hal dan uji hipotesis]
    I --> E
    H -- ya --> J[Model final dan threshold]
    J --> K[Storytelling dan keputusan]
    K --> L[Deploy dan monitoring]
```

## Definisi, Analogi, Fungsi, dan Contoh

| Lapis | Penjelasan |
|---|---|
| Definisi | Flow data science adalah urutan kerja dari pertanyaan bisnis sampai keputusan yang bisa diukur |
| Analogi | Seperti navigasi kapal: tujuan dulu, cek peta dan cuaca, siapkan bahan bakar, lalu berlayar dan koreksi arah |
| Fungsi | Menjaga agar setiap langkah punya alasan, tidak melompat ke model, dan mudah diaudit |
| Contoh | Sebelum membuat model churn, tulis dulu metrik sukses: menurunkan biaya retensi 15 persen dengan threshold yang biaya kesalahannya paling rendah |

## Alur Proyek Machine Learning

```mermaid
flowchart LR
    A[Problem framing] --> B[Data split]
    B --> C[Preprocessing pipeline]
    C --> D[Baseline model]
    D --> E[CV dan metrik]
    E --> F[Error analysis]
    F --> G[Feature engineering]
    G --> H[Model selection]
    H --> I[Threshold dan kalibrasi]
    I --> J[Final test]
    J --> K[Deploy dan monitoring]
```

## Alur ARA ITS 8.0

```mermaid
flowchart TD
    A[Pahami aturan] --> B[Load train dan test]
    B --> C[EDA 10 insight]
    C --> D[CV setup 5 fold stratified]
    D --> E[Baseline Logistic Regression]
    E --> F[Feature engineering]
    F --> G[LightGBM]
    G --> H[Blend dan threshold]
    H --> I[Validasi submission]
    I --> J[Pilih 3 submission final]
    J --> K[Slide 10 sampai 12 dan Q&A]
```

## Kesalahan Umum

1. Langsung tuning tanpa baseline dan tanpa metrik bisnis.
2. Melihat test set berulang kali sampai test set menjadi validation set.
3. Menghapus baris missing tanpa memahami mekanismenya.
4. Memakai fitur yang tidak tersedia saat prediksi.
5. Menyimpulkan korelasi sebagai sebab tanpa desain eksperimen.

## Latihan

1. Tulis satu pertanyaan bisnis dari data Telco churn.
2. Ubah pertanyaan itu menjadi metrik ML dan metrik biaya.
3. Gambar ulang flow 8 fase tanpa melihat diagram.
4. Sebutkan satu risiko leakage di setiap fase.
