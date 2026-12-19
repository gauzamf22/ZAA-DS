# Minggu 55 CV Model, Deteksi, Segmentasi, Evaluasi, Deployment

Bulan 15: Spesialisasi Computer Vision, NLP Pipeline, dan LLM

## Tema

Dari enhancement ke model: CNN, transfer learning, deteksi objek, segmentasi, evaluasi, deployment, dan monitoring.

## Tujuan Pembelajaran

* Memahami convolution, weight sharing, receptive field, pooling, batch norm, residual, dan depthwise separable conv.
* Menyusun resep transfer learning yang benar: freeze, unfreeze bertahap, LR kecil, early stopping.
* Menghitung IoU, NMS, mAP, Dice, dan IoU mask.
* Menganalisis kegagalan model: confusion matrix, per kelas, robustness noise, failure gallery.
* Merencanakan deployment: ONNX, quantization, latensi p95, versioning, monitoring drift.

## Prasyarat

* Minggu 54 selesai; notebook 19 Run All.
* Notebook 10 dan 15 selesai.

## Bahan Bacaan

* `docs/12-materi-tambahan/10-computer-vision.md` (Tahap 6 sampai 11)
* `notebooks/19_computer_vision_pipeline_lengkap.ipynb`

## Notebook yang Dijalankan

* `notebooks/19_computer_vision_pipeline_lengkap.ipynb` (Tahap 6 sampai 10)

## Dataset

* Bentuk sintetis dan `load_digits`.
* Contoh kotak dan mask ground truth dari generator notebook.

## Rincian Pembahasan Lengkap per Tahap

### Tahap 6: CNN dan Transfer Learning

* Convolution 2D: kernel digeser, weight sharing, feature map.
* Rumus ukuran output: `floor((in + 2p - k)/s) + 1`.
* Pooling, batch normalization, dropout, residual, depthwise separable.
* Transfer learning: pilih backbone, ganti head, freeze, unfreeze blok terakhir, LR kecil, cosine schedule.
* Normalisasi ImageNet (mean/std) harus sama saat train dan inferensi.

### Tahap 7: Deteksi Objek

* Kotak `(x1,y1,x2,y2)` vs `(cx,cy,w,h)`; YOLO menormalisasi 0-1.
* IoU: irisan dibagi gabungan.
* NMS: urutkan confidence, buang kotak dengan IoU > ambang.
* Confidence threshold dan pengaruhnya ke precision/recall.
* mAP@0.5 dan mAP@0.5:0.95; analisis objek kecil/sedang/besar.

### Tahap 8: Segmentasi

* Semantik, instance, panoptik.
* U-Net: encoder, decoder, skip connection.
* Dice dan IoU mask.
* Threshold Otsu, morphological opening/closing, largest component.
* Overlay prediksi vs ground truth.

### Tahap 9: Evaluasi dan Error Analysis

* Confusion matrix, classification report per kelas.
* Robustness test: noise, blur, brightness, JPEG.
* Failure gallery 20 contoh dan dugaan penyebab.
* Kalibrasi dan kurva biaya.
* Membandingkan baseline klasik vs CNN/transfer learning.

### Tahap 10: Optimasi dan Deployment

* Export ONNX, quantization int8, pruning, distillation, batching.
* Latensi p50/p95, throughput, memori.
* Versioning model, preprocessing, threshold.
* API kontrak dan fallback human review.

### Tahap 11: Monitoring dan Tata Kelola

* Input drift: kecerahan, ketajaman, ukuran, kompresi.
* Output drift: distribusi prediksi, confidence, human review.
* Privasi: sensor wajah/PII, retensi log.
* Feedback loop dari human review ke dataset.

## Latihan

1. Hitung parameter layer conv dan bandingkan dengan fully connected.
2. Implementasikan NMS untuk 6 kotak dengan ambang IoU 0,3 dan 0,5.
3. Implementasikan threshold Otsu dan morphological cleaning; ukur Dice/IoU.
4. Tambahkan noise 0,25 ke digits; bandingkan LR baseline vs LR dengan noise augmentation.
5. Tulis model card CV: tujuan, data, metrik, latensi, batasan, monitoring.
6. Buat failure gallery 8 digit salah klasifikasi.
7. Commit dengan pesan `minggu-55: CV model dan deployment`.

## Deliverable

* Model card CV lengkap dengan metrik test, latensi, dan rencana monitoring.
* Tabel perbandingan IoU/NMS/Dice dari eksperimen.
* Notebook 19 Run All tanpa error.

## Estimasi Waktu

10 sampai 12 jam.

## Kriteria Selesai

* [ ] Bisa menjelaskan ruang lingkup CNN dan transfer learning.
* [ ] Bisa menghitung IoU dan Dice manual.
* [ ] Bisa menjelaskan NMS dan mAP.
* [ ] Bisa menulis model card dan monitoring drift.
* [ ] Semua latihan dikerjakan dan di-commit.
