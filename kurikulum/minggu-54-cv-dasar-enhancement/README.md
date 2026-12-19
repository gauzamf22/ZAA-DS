# Minggu 54 Computer Vision Dasar Dan Image Enhancement

Bulan 15: Spesialisasi Computer Vision, NLP Pipeline, dan LLM

## Tema

Computer vision dasar, loader aman, dan **image enhancement** yang diukur dengan ablation.

## Tujuan Pembelajaran

* Memahami 12 tahap pipeline CV dan menempatkan image enhancement di tahap 3.
* Mampu membaca gambar dengan benar: shape, channel, dtype, EXIF.
* Mampu menjelaskan dan mengimplementasikan gamma, contrast stretch, histogram equalization, CLAHE, flat field, denoise, dan unsharp mask.
* Mampu mengukur enhancement dengan metrik gambar (kontras, entropy, sharpness, PSNR/SSIM) dan ablation model (HOG + Logistic Regression).
* Mampu membuat split anti-leakage per gambar/grup.

## Prasyarat

* Minggu 39 dan 40 selesai (deep learning dasar dan MLP).
* Notebook 15 dan 19 sudah Run All.
* `python scripts/check_env.py` semua OK.

## Bahan Bacaan

* `docs/12-materi-tambahan/10-computer-vision.md` (Tahap 0 sampai 5)
* `notebooks/19_computer_vision_pipeline_lengkap.ipynb`
* `notebooks/optional/06_cv_image_enhancement_lanjut.ipynb`

## Notebook yang Dijalankan

* `notebooks/19_computer_vision_pipeline_lengkap.ipynb`
* `notebooks/optional/06_cv_image_enhancement_lanjut.ipynb`

## Dataset

* Citra bentuk sintetis bersih dan terdegradasi (dibangkitkan di notebook).
* `sklearn.datasets.load_digits` untuk klasifikasi baseline.

## Rincian Pembahasan Lengkap per Tahap

### Tahap 0: Framing

* Jenis tugas: klasifikasi, deteksi, segmentasi, enhancement, retrieval gambar.
* Metrik utama dan pendukung untuk tiap tugas.
* Biaya false positive vs false negative dan ambang keputusan.

### Tahap 1: Data, Anotasi, dan Split

* Metadata sumber: kamera, pencahayaan, resolusi.
* QA anotasi dan inter-annotator agreement.
* Split per gambar dan per grup; hapus duplikat dan near-duplicate.

### Tahap 2: Loader Aman

* EXIF transpose, konversi RGB/grayscale, buang alpha.
* Dtype `uint8` vs `float32`, skala 0-255 vs 0-1.
* Verifikasi shape, dtype, min, max di setiap pipeline.

### Tahap 3: Image Enhancement (Fokus)

* Gamma correction: `x ** gamma`; gamma < 1 menerangkan bayangan, gamma > 1 menggelapkan highlight.
* Contrast stretch: meregangkan persentil 2-98; alternatif 1-99 dan 5-95.
* Histogram equalization global: CDF intensitas; risiko noise ikut menguat.
* CLAHE: equalization lokal per tile dengan `clip_limit`; tiles 4/6/8, clip 1/2/4.
* Flat field correction: estimasi latar Gaussian lalu bagi; menghapus gradien iluminasi.
* Denoise: Gaussian (noise halus), median (salt-pepper), bilateral (jaga tepi).
* Unsharp mask: `x + amount * (x - blur)`; amount 0,2-0,5; radius 1-2; risiko halo.
* Urutan aman: flat field -> denoise -> contrast stretch -> CLAHE bila perlu -> unsharp tipis terakhir.
* Metrik: kontras (std), entropy, sharpness (Laplacian variance), PSNR/SSIM setelah pencocokan rentang.
* Prinsip: enhancement diukur dengan ablation model, bukan selera visual; simpan versi pipeline.

### Tahap 4: Augmentasi

* Geometrik: flip, rotasi kecil, crop, translasi.
* Fotometrik: brightness, contrast, gamma, noise, blur, cutout.
* Hanya untuk data latih; kotak dan mask mengikuti transformasi yang sama.
* Domain rule: jangan flip untuk teks, jangan rotasi 90 untuk objek berorientasi.

### Tahap 5: Fitur Klasik dan Baseline

* HOG dari nol: gradien, arah, bin, normalisasi per cell.
* Baselines: pixel + PCA, HOG + Logistic Regression/Random Forest, color histogram.
* Membandingkan baseline bersih vs terdegradasi vs ter-enhanced.

## Latihan

1. Implementasikan gamma, contrast stretch, dan CLAHE tiled memakai NumPy; bandingkan dengan `cv2.createCLAHE`.
2. Sweep gamma 0,4 sampai 1,7 dan catat kontras, entropy, dan sharpness.
3. Sweep CLAHE tiles 4/6/8 dan clip 1/2/4; jelaskan tradeoff noise.
4. Bandingkan Gaussian, median, dan bilateral pada noise halus vs salt-pepper.
5. Buat ablation HOG: tanpa enhancement, flat+stretch, flat+denoise+stretch, plus CLAHE, plus unsharp; pilih berdasarkan validasi kondisi gabungan.
6. Tulis laporan 1 halaman berisi tabel ablation dan keputusan.
7. Commit dengan pesan `minggu-54: CV enhancement ablation`.

## Deliverable

* Laporan ablation enhancement dengan tabel validasi dan test pemenang.
* Notebook 19 dan optional 06 Run All tanpa error.
* Panel before/after dan grafik sweep parameter.

## Estimasi Waktu

10 sampai 12 jam, dibagi: 2 jam baca konsep, 4 jam implementasi dan sweep, 3 jam ablation dan error analysis, 1 jam laporan dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Setiap operator enhancement punya penjelasan definisi, analogi, dan risiko.
* [ ] Ablation menunjukkan dampak kuantitatif pada macro F1 validasi.
* [ ] Model card enhancement mencatat urutan, parameter, dan versi pipeline.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
