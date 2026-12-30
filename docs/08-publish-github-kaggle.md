# Publikasi GitHub dan Kaggle

Dokumen ini menjelaskan cara menyimpan repo ke GitHub dan mempublikasikan notebook ke Kaggle melalui API tanpa pernah menulis token ke dalam repo.

## Bagian 1: Git Lokal

```bash
cd "D:/DATA SCIENCE/belajar-data-science"
git init -b main
git add .
git commit -m "awal: kurikulum belajar data science 1 tahun"
```

Semua file sensitif sudah masuk `.gitignore`, termasuk `.venv/`, `.env`, `references/*`, `models/*.joblib`, dan `kaggle/output/*`.

## Bagian 2: Push GitHub

Repo Lomba harus privat selama lomba. Repo yang dipakai di proyek ini adalah `gauzamf22/belajar-data-science-lengkap-` dan sudah di-push ke branch `main`. Jika aturan Lomba mewajibkan privat, ubah visibility lewat GitHub Settings. Perintah umum:

```bash
git remote add origin https://github.com/gauzamf22/belajar-data-science-lengkap-.git
git branch -M main
git push -u origin main
```

Untuk autentikasi, gunakan credential manager atau SSH key. Jangan pernah menempelkan personal access token ke file atau riwayat git.

Jika repo sudah di-push dan token pernah bocor, segera revoke di GitHub Settings lalu buat token baru.

## Bagian 3: Kaggle API

Akun Kaggle: `muhammadgauzafaliha`. Token berada di `C:\Users\ASUS\.kaggle\access_token` dan tidak boleh disalin ke repo.

```bash
python scripts/check_kaggle.py
```

Script ini hanya mencetak username dan status, tidak pernah mencetak token.

## Bagian 4: Struktur Publikasi Kaggle

```text
kaggle/kernel/
├── kernel-metadata.json
└── notebook.ipynb
```

Metadata default:

```json
{
  "id": "muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap",
  "title": "Belajar Data Science dan Machine Learning Lengkap",
  "code_file": "notebook.ipynb",
  "language": "python",
  "kernel_type": "notebook",
  "is_private": true,
  "enable_gpu": false,
  "enable_tpu": false,
  "enable_internet": false,
  "dataset_sources": [],
  "kernel_sources": [],
  "competition_sources": []
}
```

Notebook Kaggle bersifat self contained: tidak mengimpor `src`, tidak membaca file lokal, dan memakai dataset bawaan Scikit Learn serta data sintetis.

## Bagian 5: Push dan Poll

```bash
python scripts/run_kaggle_notebook.py
python scripts/push_kaggle.py
```

`push_kaggle.py` akan:

1. Autentikasi dengan API.
2. Menulis metadata.
3. Memanggil `kernels_push`.
4. Poll `kernels_status` sampai `COMPLETE` atau error, batas 30 menit.
5. Mengunduh output ke `kaggle/output/`.
6. Mencetak URL.

Kaggle membatasi judul maksimal 50 karakter. Judul rencana yang lebih panjang ditolak dengan pesan `The title cannot exceed 50 characters`, sehingga judul final dipendekkan menjadi `Belajar Data Science dan Machine Learning Lengkap` (49 karakter). Slug yang diturunkan Kaggle dari judul itu adalah `belajar-data-science-dan-machine-learning-lengkap`, dan script membaca `ref` dari response push untuk polling serta unduh output. Fallback slug tetap tersedia.

## Bagian 6: Private atau Public

Default `is_private: true` sesuai aturan Lomba. Ubah menjadi `false` hanya jika lomba selesai atau kamu sengaja ingin portofolio publik. Ini keputusan pemilik akun.

## Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| `401 Unauthorized` | token tidak terbaca atau kedaluwarsa | cek `C:\Users\ASUS\.kaggle\access_token`, buat token baru |
| `409 Conflict` slug | slug sudah dipakai | script fallback ke slug alternatif |
| `kernels_push` gagal validasi | metadata tidak lengkap | periksa field wajib di metadata |
| Status `ERROR` | error eksekusi notebook | lihat log di halaman Kaggle, jalankan `run_kaggle_notebook.py` lokal |
| Timeout poll | antrean panjang | tunggu dan jalankan ulang poll |
