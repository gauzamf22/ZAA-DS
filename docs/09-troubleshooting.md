# Troubleshooting: 30 Error Umum dan Solusinya

| No | Error atau gejala | Penyebab umum | Solusi |
|---:|---|---|---|
| 1 | `ModuleNotFoundError: sklearn` | package terpasang di env lain | aktifkan `.venv` lalu `pip install -r requirements.txt` |
| 2 | `python` tidak dikenali | PATH belum diatur | pasang Python dengan centang Add to PATH |
| 3 | `Activate.ps1 cannot be loaded` | execution policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| 4 | `FileNotFoundError` data | belum jalankan script data | jalankan `fetch_data.py`, `make_extra_data.py`, `setup_sql.py` |
| 5 | `find_project_root` gagal | cwd di luar repo | buka notebook dari root repo atau pakai cell bootstrap path |
| 6 | `KeyError` kolom | nama kolom salah atau spasi | cetak `df.columns.tolist()` dan strip nama |
| 7 | `SettingWithCopyWarning` | assignment pada salinan | pakai `.copy()` atau `.loc` |
| 8 | `ValueError: could not convert string to float` | kolom numerik berisi spasi | `pd.to_numeric(col, errors="coerce")` |
| 9 | `NaN` setelah perhitungan | missing atau pembagian nol | cek dengan `df.isna().sum()` |
| 10 | `ConvergenceWarning` LogisticRegression | iterasi kurang | `max_iter=1000` dan scaling |
| 11 | LightGBM error kategori | kolom campur tipe | encode kategori lewat pipeline |
| 12 | `Input contains NaN` | model tidak menerima NaN | imputasi di Pipeline |
| 13 | Skor CV terlalu tinggi | leakage | cek fitur masa depan dan target encoding |
| 14 | Skor CV terlalu rendah | underfitting atau fitur salah | cek baseline dan distribusi target |
| 15 | `RandomizedSearchCV` lambat | ruang parameter besar | batasi `n_iter` dan `n_jobs=-1` |
| 16 | `n_jobs=-1` crash di Windows | multiprocessing | set `n_jobs=None` atau 1 |
| 17 | Plot tidak muncul | backend interaktif | jalankan di Jupyter atau simpan dengan `savefig` |
| 18 | Matplotlib error font | font tidak tersedia | jangan set font khusus |
| 19 | Notebook Kaggle error internet | internet dimatikan | jangan unduh data di notebook Kaggle |
| 20 | Kaggle `401` | token kedaluwarsa | perbarui file token di luar repo |
| 21 | Kaggle `409` | slug bentrok | pakai slug fallback |
| 22 | Kaggle status `ERROR` | error cell | baca log, jalankan lokal dulu |
| 23 | `nbclient` timeout | notebook terlalu berat | kurangi iterasi atau naikkan timeout hati-hati |
| 24 | PDF tidak terbentuk | XeLaTeX tidak ada | pasang MiKTeX atau andalkan fallback reportlab |
| 25 | Pandoc missing | belum terpasang | pasang Pandoc dari situs resmi |
| 26 | Git menolak push | remote butuh auth | login credential manager atau SSH |
| 27 | Git mendeteksi file besar | artefak model atau output | cek `.gitignore` dan hapus dari index |
| 28 | `sqlite3 foreign key mismatch` | urutan insert salah | jalankan `setup_sql.py` sesuai urutan |
| 29 | `UnicodeEncodeError` Windows | print karakter non ASCII | set `PYTHONUTF8=1` atau hindari emoji |
| 30 | Repo lokal membengkak | output notebook berat | bersihkan output dengan `nbstripout` atau hapus `outputs` |

## Cara Melaporkan Error dengan Baik

1. Tulis pesan error lengkap, jangan hanya ringkasannya.
2. Catat apa yang dijalankan persis.
3. Tulis hipotesis penyebab.
4. Uji satu perubahan kecil.
5. Catat solusi di `docs/10-learning-log-template.md`.
