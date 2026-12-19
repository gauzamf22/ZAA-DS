# Setup Lokal Windows: Python, Jupyter, Git, dan Kaggle

Tujuan dokumen ini adalah memastikan semua alat siap dipakai sebelum membuka notebook pertama. Versi yang dipakai di repo ini: Python 3.13.5, `notebook 7.5.5`, `nbclient 0.10.4`, `numpy 2.5.3`, `pandas 3.0.5`, `matplotlib 3.11.2`, `seaborn 0.13.2`, `scipy 1.18.1`, `scikit-learn 1.9.1`, `lightgbm 4.7.0`.

## 1. Cek Python

Buka PowerShell lalu jalankan:

```powershell
python --version
python -c "import sys; print(sys.executable)"
```

Jika versi bukan 3.13.x, pasang dari python.org dan centang `Add python.exe to PATH`.

## 2. Buat Virtual Environment

```powershell
cd "D:\DATA SCIENCE\belajar-data-science"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Jika PowerShell menolak aktivasi script, jalankan:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 3. Verifikasi Library

```powershell
python scripts/check_env.py
```

Script ini mencetak `OK` untuk Python, library, folder data, dan hak tulis. Jika ada `FAIL`, baca `docs/09-troubleshooting.md`.

## 4. Jalankan Jupyter

```powershell
jupyter notebook
```

Buka `notebooks/00_mulai_di_sini.ipynb`, lalu klik `Kernel` lalu `Restart & Run All`. Pastikan tidak ada cell yang error.

Alternatif tanpa membuka browser:

```powershell
python scripts/run_all.py
```

## 5. Git Lokal

```powershell
git init -b main
git status
```

Repo ini sudah memiliki `.gitignore`. Jangan pernah menambahkan token, `.env`, atau isi folder `references/` ke Git. Remote GitHub dibuat privat selama lomba ARA. Panduan push ada di `docs/08-publish-github-kaggle.md`.

## 6. Kaggle Token

Token Kaggle disimpan di luar repo, yaitu di `C:\Users\ASUS\.kaggle\access_token`. File ini tidak boleh disalin ke repo. Verifikasi tanpa mencetak token:

```powershell
python scripts/check_kaggle.py
```

Jika autentikasi gagal, buat token baru di halaman Settings Kaggle, simpan ke path di atas, lalu ulangi. Jangan pernah menempelkan token ke kode, notebook, atau commit.

## 7. Data dan Database

```powershell
python scripts/fetch_data.py
python scripts/make_extra_data.py
python scripts/setup_sql.py
```

Perintah ini mengunduh lima dataset publik, membuat data simulasi ARA, dan membangun `data/processed/belajar.db`.

## 8. PDF dan Diagram

```powershell
python scripts/build_visuals.py
python scripts/build_pdf.py
```

Jika Pandoc atau LaTeX belum ada, pasang Pandoc dan MiKTeX. Script akan mencoba XeLaTeX, lalu pdflatex, lalu fallback reportlab.

## Checklist Setup

* [ ] Python 3.13.x aktif
* [ ] Virtual environment aktif
* [ ] `python scripts/check_env.py` semua OK
* [ ] `python -m unittest discover -s tests -v` lulus
* [ ] `jupyter notebook` terbuka
* [ ] `git --version` jalan
* [ ] `python scripts/check_kaggle.py` berhasil
* [ ] Notebook 00 selesai `Restart & Run All`
