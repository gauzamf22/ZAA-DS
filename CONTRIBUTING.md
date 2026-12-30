# Panduan Kontribusi Open Source ZAA'DS (ZAA DS)

Terima kasih sudah tertarik ikut mengembangkan **ZAA'DS** (*From Beginner to Advanced*)!

## Cara Berkontribusi
1. **Fork** repositori `https://github.com/gauzamf22/ZAA-DS`.
2. Buat branch baru yang deskriptif, misalnya `feat/notebook-timeseries-baru`.
3. Lakukan perubahan pada notebook, materi, algoritma, atau fitur website.
4. Pastikan seluruh validasi otomatis lulus tanpa error:
   ```bash
   node website/frontend/scripts/validate-content.mjs
   cd website/frontend && pnpm run typecheck
   ```
5. Kirim **Pull Request** dengan ringkasan perubahan yang jelas.

## Ide Kontribusi yang Sangat Membantu
* Penambahan studi kasus nyata, notebook lanjutan, atau dataset ringan berlisensi terbuka.
* Perbaikan bug antarmuka, responsivitas, atau optimasi kecepatan eksekusi Pyodide / SQL.
* Penambahan kuis, penjelasan analogi pemula, atau terjemahan bahasa Inggris.
