# Kaggle: Notebook Self Contained dan Pipeline Publish

Folder ini berisi notebook Kaggle dan metadata untuk publikasi melalui API.

## Isi

* `kernel/notebook.ipynb`: notebook self contained, tanpa impor `src`, tanpa file lokal, tanpa internet.
* `kernel/kernel-metadata.json`: metadata yang ditulis ulang oleh `scripts/push_kaggle.py`.
* `output/`: hasil eksekusi lokal dan output Kaggle; isinya di-ignore kecuali `.gitkeep`.

## Kontrak Notebook Kaggle

* Judul: **Belajar Data Science dan Machine Learning Lengkap** (49 karakter; batas Kaggle 50 karakter)
* ID aktual: `muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap`
* URL: https://www.kaggle.com/code/muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap
* Status: COMPLETE versi 3 (48 cell, self contained, mencakup CV enhancement, NLP pipeline, dan LLM/RAG)
* Fallback slug jika ditolak: `muhammadgauzafaliha/belajar-ds-ml-lengkap`
* `code_file`: `notebook.ipynb`
* `language`: `python`
* `kernel_type`: `notebook`
* `is_private`: `true` secara default sesuai aturan ARA
* `enable_gpu`: `false`
* `enable_tpu`: `false`
* `enable_internet`: `false`
* `dataset_sources`, `kernel_sources`, `competition_sources`: kosong

## Menjalankan Lokal

```bash
python scripts/run_kaggle_notebook.py
```

Script menjalankan notebook dari kernel bersih, menyimpan `kaggle/output/local_executed.ipynb`, dan gagal jika ada sel yang error.

## Publish

```bash
python scripts/check_kaggle.py
python scripts/push_kaggle.py
```

`push_kaggle.py` membaca username dari API, menulis metadata, memanggil `kernels_push`, memantau `kernels_status` sampai `COMPLETE` atau error dengan batas 30 menit, mengunduh output ke `kaggle/output/`, lalu mencetak URL.

Token Kaggle disimpan di luar repo, yaitu `C:\Users\ASUS\.kaggle\access_token`. Token tidak pernah ditulis ke repo atau output.

## Isi Notebook

1. Ringkasan roadmap 1 tahun.
2. Setup dan versi library.
3. Demo Python dasar.
4. NumPy dan benchmark vectorization.
5. Pandas dan sintesis dataset churn.
6. EDA dengan insight dan keputusan.
7. Statistika deskriptif dan A/B testing.
8. Pipeline ML, split, dan cross validation.
9. Regresi dengan diabetes.
10. Klasifikasi churn dan metrik bisnis.
11. Threshold, biaya, confusion matrix, ROC, PR.
12. Feature engineering dan GBDT.
13. Permutation importance dan blend OOF.
14. Strategi ARA ITS 8.0.
15. Latihan dan checklist.

Semua data berasal dari dataset bawaan Scikit Learn atau dibuat di dalam notebook. Tidak ada ketergantungan pada file repo lokal.
