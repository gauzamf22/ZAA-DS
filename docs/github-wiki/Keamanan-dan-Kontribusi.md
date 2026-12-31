# Keamanan dan Kontribusi

## 7 Lapisan Keamanan Aktif
1. Isolasi lingkungan proses IPython Kernel cloud dan pemblokiran SSRF (`127.0.0.1`, `169.254.169.254`).
2. SQLite mode baca murni (`?mode=ro`) dan penonaktifan akses berkas arbitrer pada DuckDB.
3. Mermaid `securityLevel: "strict"` untuk perlindungan XSS pada diagram SVG.
4. Validasi jalur kanonis (`.resolve()` & `is_relative_to()`) dengan pembatasan kuota berkas.
5. Validasi CORS whitelist domain resmi serta header HSTS, `nosniff`, `X-Frame-Options`, dan `Permissions-Policy`.
6. Autentikasi PBKDF2 SHA-256 + HMAC JWT + RBAC `owner` di sisi server, serta isolasi penuh `solution_blob` kompetisi.
7. Rate limiter per IP, batas kernel aktif per node, dan isolasi riwayat percakapan per pengguna.

## Alur Kontribusi Pull Request
1. Fork repositori `https://github.com/gauzamf22/ZAA-DS`.
2. Buat branch fitur baru dan lakukan perubahan.
3. Pastikan `node website/frontend/scripts/validate-content.mjs` dan `pnpm run typecheck` lulus tanpa galat.
4. Kirimkan Pull Request ke branch `main`.
