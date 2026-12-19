# Strategi ARA ITS 8.0

Dokumen ini adalah panduan operasional lomba ARA ITS 8.0. Aturan dan komposisi penilaian mengikuti guidebook ARA ITS 8.0 pada saat penyusunan repo. Verifikasi ulang halaman kompetisi sebelum submit karena penyelenggara dapat memperbarui aturan.

## Aturan dan Komposisi Penilaian

| Komponen | Bobot | Rincian |
|---|---:|---|
| Kaggle | 60 persen | publik 15 persen, privat 45 persen |
| Notebook | 40 persen | EDA 15 persen, processing 15 persen, model 10 persen |
| Final | 65 persen dari total akhir | komunikasi dan presentasi |

Implikasi praktis:

1. Notebook adalah 40 persen dan dinilai rubrik. Jangan hanya mengejar skor.
2. Public leaderboard hanya melihat 30 persen data. Jangan overfit ke publik.
3. Submit lima kali per hari, pilih tiga submission final.
4. Dilarang memakai AutoML atau LLM untuk menghasilkan prediksi.
5. Notebook lomba tidak dipublikasikan sampai lomba selesai.

## Timeline 16 Hari Persiapan

| Hari | Baca dan kerjakan | Target |
|---|---|---|
| 1 | README, docs 01, 02, 03, notebook 00 | environment siap dan paham alur |
| 2 | notebook 01 dan 03 | 15 pertanyaan Pandas |
| 3 | notebook 02 dan 04 | array, cleaning, dan data bersih |
| 4 | notebook 05 | 10 grafik dengan insight |
| 5 | notebook 06 | statistik, uji hipotesis, A/B |
| 6 | notebook 08 | baseline pipeline dan CV |
| 7 | notebook 09 | regresi dan residual analysis |
| 8 | notebook 10 | klasifikasi, metrik, threshold |
| 9 | notebook 11 bagian FE dan encoding | fitur baru dan log CV |
| 10 | notebook 11 bagian LightGBM dan explainability | model GBDT dan importance |
| 11 | notebook 16 bagian EDA sampai CV | simulasi setengah jalan |
| 12 | notebook 16 bagian FE, model, blend, submission | submission simulasi |
| 13 | notebook 17 | template rubrik ARA |
| 14 | ulang notebook 16 dari awal tanpa melihat | uji ingatan dan perbaiki error |
| 15 | docs 04 | strategi lomba dan checklist |
| 16 | buat slide dan latihan presentasi 5 kali | deck dan Q&A |

## Jadwal Harian saat Lomba

| Waktu | Kegiatan | Output |
|---|---|---|
| 07.00 sampai 08.00 | baca ulang aturan, cek submission harian | catatan revisi |
| 08.00 sampai 10.00 | EDA pertanyaan baru | 2 insight dan 1 grafik |
| 10.00 sampai 12.00 | eksperimen FE dan model | satu hipotesis dan skor CV |
| 13.00 sampai 15.00 | blend dan threshold | tabel CV dan threshold |
| 15.00 sampai 16.30 | validasi submission dan submit | satu submission tercatat |
| 16.30 sampai 17.30 | error analysis | daftar kesalahan dan rencana besok |
| 19.00 sampai 20.30 | rapikan notebook sesuai rubrik | bagian EDA, processing, model |

## Strategi 8 Hari Lomba

1. Hari 1: baseline hari pertama. Load data, buat submission valid, simpan skor CV.
2. Hari 2: EDA terarah. Fokus pada missing, distribusi target, korelasi, kardinalitas.
3. Hari 3: feature engineering tahap satu. Rasio, interaksi, tanggal, agregasi.
4. Hari 4: model GBDT pertama. LightGBM dengan early stopping dan CV.
5. Hari 5: tuning ringan dan feature selection.
6. Hari 6: blend dua atau tiga model (Logistic Regression, Random Forest, LightGBM).
7. Hari 7: threshold dan kalibrasi, submit final pertama dan kedua.
8. Hari 8: freeze dan submit final ketiga, rapikan notebook.

## Cross Validation yang Dipakai

```python
from sklearn.model_selection import StratifiedKFold
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
```

Gunakan seed 42 di semua tempat. Simpan skor OOF untuk membandingkan eksperimen.

## Feature Engineering yang Aman

1. Hitung fitur agregasi hanya dari data latih di dalam fold.
2. Target encoding wajib out of fold, tersedia di `src.features.target_encode_with_cv`.
3. Jangan pakai fitur yang hanya ada saat target diketahui.
4. Kolom ID tidak masuk fitur.
5. Tanggal diubah menjadi fitur kalender dan selisih hari.

## Rubrik Notebook ARA

| Bagian | Bobot | Isi minimal |
|---|---:|---|
| EDA | 15 persen | kamus data, missing, distribusi, korelasi, 5 insight dengan keputusan |
| Processing | 15 persen | cleaning, imputasi di pipeline, encoding, scaling, fitur baru, alasan |
| Model | 10 persen | baseline, CV, minimal dua model, metrik, threshold, error analysis, submission |

Setiap grafik wajib punya insight dan keputusan. Setiap code cell wajib punya tujuan dan penjelasan.

## Slide 10 sampai 12 Halaman

1. Judul dan tim.
2. Pertanyaan bisnis dan metrik sukses.
3. Dataset dan kamus kolom.
4. Missing, duplikat, dan kualitas data.
5. Lima insight EDA terbaik.
6. Feature engineering dan alasan.
7. Arsitektur pipeline.
8. Perbandingan model dan tabel CV.
9. Threshold dan analisis biaya.
10. Error analysis dan keterbatasan.
11. Kesimpulan dan rekomendasi.
12. Rencana pengembangan.

## Bank Pertanyaan Q&A

1. Kenapa memilih metrik ini?
2. Bagaimana mencegah data leakage?
3. Kenapa memakai StratifiedKFold?
4. Apa perbedaan hasil CV dan leaderboard?
5. Fitur mana yang paling penting dan kenapa?
6. Bagaimana menangani missing value?
7. Kenapa threshold bukan 0,5?
8. Apa risiko model ini jika dipakai di industri?
9. Bagaimana model ini dipantau setelah deploy?
10. Apa yang akan dilakukan dengan tambahan data?

## Checklist Diskualifikasi dan Kepatuhan

* [ ] Tidak memakai AutoML.
* [ ] Tidak memakai LLM untuk menghasilkan prediksi.
* [ ] Tidak memakai data eksternal di luar yang diizinkan.
* [ ] Tidak melakukan submission dari akun selain akun tim.
* [ ] Tidak mempublikasikan notebook atau solusi selama lomba.
* [ ] Tidak hardcode label test.
* [ ] Tidak mengubah aturan submission.
* [ ] Submit maksimal lima kali per hari, final tiga.
