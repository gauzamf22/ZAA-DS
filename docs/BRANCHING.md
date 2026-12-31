# Standar Branching dan Pull Request ZAA'DS

Dokumen ini menetapkan alur percabangan Git dan peninjauan Pull Request pada repositori `gauzamf22/ZAA-DS` agar riwayat pengembangan tetap terstruktur dan mudah diaudit.

## Struktur Branch Utama

| Branch | Fungsi | Kebijakan Merge |
|---|---|---|
| `main` | Branch produksi yang langsung tersambung ke Vercel dan Railway | Hanya menerima perubahan terverifikasi melalui Pull Request atau pemeliharaan langsung pemilik |
| `develop` | Branch integrasi harian untuk menggabungkan fitur sebelum rilis | Target awal untuk branch fitur, perbaikan, dan pembaruan dependensi |
| `release/v2.x` | Snapshot rilis stabil untuk pemeliharaan versi tertentu | Dibuat dari `main` saat rilis minor atau mayor |

## Konvensi Penamaan Branch

* `feat/<nama-fitur>`: penambahan fitur baru pada frontend, backend, atau kurikulum.
* `fix/<nama-perbaikan>`: perbaikan bug fungsional, responsivitas, atau keamanan.
* `docs/<topik>`: pembaruan README, panduan, atau halaman Wiki.
* `chore/<tugas>`: konfigurasi CI/CD, Docker, atau pembaruan dependensi.

## Daftar Periksa Sebelum Pull Request

1. Pastikan `node website/frontend/scripts/validate-content.mjs` lulus 100%.
2. Pastikan `pnpm run typecheck` di `website/frontend` selesai tanpa galat TypeScript.
3. Untuk perubahan backend, pastikan `python -m py_compile` dan uji CRUD lulus tanpa kebocoran data sensitif.
4. Seluruh Pull Request dari kontributor eksternal wajib melalui tinjauan manual `@gauzamf22` sesuai `.github/CODEOWNERS`.
