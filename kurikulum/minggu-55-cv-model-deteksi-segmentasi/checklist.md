# Checklist minggu-55-cv-model-deteksi-segmentasi

Tema: CNN, deteksi, segmentasi, evaluasi, deployment CV

## Baca dan Pahami

* [ ] Baca `docs/12-materi-tambahan/10-computer-vision.md` Tahap 6 sampai 11.
* [ ] Jelaskan convolution, weight sharing, receptive field.
* [ ] Jelaskan IoU, NMS, mAP, Dice dengan analogi sendiri.
* [ ] Jelaskan kenapa preprocessing deployment harus sama dengan training.

## Kerjakan

* [ ] Jalankan notebook 19 Tahap 6 sampai 10.
* [ ] Hitung IoU dua kotak secara manual dan verifikasi dengan fungsi.
* [ ] Jalankan NMS pada 6 kandidat kotak; bandingkan ambang 0,3 dan 0,5.
* [ ] Jalankan segmentasi Otsu + morphology; ukur Dice/IoU.
* [ ] Uji robustness noise pada digits; bandingkan model tanpa dan dengan noise augmentation.
* [ ] Tulis failure gallery 8 contoh.
* [ ] Tulis model card CV dan rencana monitoring drift.
* [ ] Catat semua error di Error Log.

## Deliverable

* [ ] Model card CV.
* [ ] Tabel evaluasi deteksi dan segmentasi.
* [ ] Commit `minggu-55: CV model dan deployment`.

## Refleksi

* Konsep paling jelas:
* Konsep perlu diulang:
* Kesalahan paling sering:
* Pertanyaan minggu depan:
* Commit hash:
