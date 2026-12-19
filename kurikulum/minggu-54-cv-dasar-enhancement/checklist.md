# Checklist minggu-54-cv-dasar-enhancement

Tema: Computer vision dasar dan image enhancement

## Baca dan Pahami

* [ ] Baca `docs/12-materi-tambahan/10-computer-vision.md` Tahap 0 sampai 5.
* [ ] Tulis 5 pertanyaan sebelum membuka notebook.
* [ ] Jelaskan gamma, contrast stretch, CLAHE, flat field, denoise, unsharp dengan analogi sendiri.
* [ ] Jelaskan kenapa enhancement harus diuji dengan ablation, bukan hanya dilihat.

## Kerjakan

* [ ] Jalankan notebook 19 (`Restart & Run All`).
* [ ] Jalankan optional 06 (`Restart & Run All`).
* [ ] Implementasikan gamma, contrast stretch, CLAHE memakai NumPy.
* [ ] Sweep gamma, persentil stretch, CLAHE tiles/clip, denoise, unsharp.
* [ ] Buat tabel metrik gambar: kontras, entropy, sharpness, PSNR/SSIM matched.
* [ ] Buat ablation HOG + Logistic Regression untuk 6 pipeline.
* [ ] Pilih pipeline dari validasi kondisi gabungan, laporkan test sekali.
* [ ] Tulis tabel `No | Kode | Arti | Kenapa penting` untuk cell penting.
* [ ] Catat setiap error di Error Log.

## Deliverable

* [ ] Laporan ablation enhancement dengan tabel validasi dan test.
* [ ] Commit dengan pesan `minggu-54: CV enhancement ablation`.

## Refleksi

* Konsep yang paling jelas minggu ini:
* Konsep yang masih perlu diulang:
* Kesalahan yang paling sering muncul:
* Satu pertanyaan untuk minggu depan:
* Commit hash:
