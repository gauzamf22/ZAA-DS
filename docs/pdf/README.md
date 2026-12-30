# Panduan PDF Handbook

Folder ini berisi `Belajar_Data_Science_1_Tahun.pdf`, hasil build dari `scripts/build_pdf.py`.

## Cara Membangun Ulang

```bash
python scripts/build_pdf.py
```

Script akan:

1. Menggabungkan `README.md`, dokumen inti `docs/00` sampai `docs/14`, indeks dan 15 deep dive `docs/12-materi-tambahan`, daftar diagram, serta ringkasan kurikulum ke `docs/handbook.md`.
2. Menjalankan Pandoc dengan XeLaTeX dan `--resource-path=docs`.
3. Jika XeLaTeX gagal, mencoba pdflatex.
4. Jika keduanya gagal, memakai fallback reportlab.
5. Menulis `docs/pdf/Belajar_Data_Science_1_Tahun.pdf`.

## Daftar Isi

* Bagian 1: Peta belajar 1 tahun dan setup.
* Bagian 2: Struktur proyek, flow data science, strategi Lomba.
* Bagian 3: Glosarium, cheatsheet, roadmap AI modern, troubleshooting.
* Bagian 4: Referensi repo, ide proyek, interview, learning log.
* Bagian 5: 15 deep dive materi tambahan.
* Bagian 6: Galeri 15 diagram dari `docs/assets/`.
* Bagian 7: Ringkasan kurikulum 57 minggu dan 15 bulan.

## Verifikasi

```bash
python - <<'PY'
from pypdf import PdfReader
r = PdfReader("docs/pdf/Belajar_Data_Science_1_Tahun.pdf")
print("halaman:", len(r.pages))
PY
```

Target: ukuran di atas 100 KB, lebih dari 50 halaman, dan memuat gambar dari `docs/assets/`.

## Catatan

* PDF dibuat ulang dari markdown; jangan mengedit PDF langsung.
* Untuk hasil terbaik, pasang Pandoc dan MiKTeX (XeLaTeX dan pdflatex).
* Fallback reportlab tetap membuat PDF tetapi tanpa tata letak LaTeX.
