# Kebijakan Keamanan (Security Policy) ZAA'DS

## Lapisan Keamanan Aktif
* **Sanitasi Environment & Sandbox Cloud Kernel**: Proses IPython Kernel tidak pernah menerima API key atau token server, dibatasi batas CPU/file (`resource.setrlimit`), dan memblokir panggilan OS/jaringan sensitif pada server cloud publik.
* **SQL Read Only & DuckDB External Access Disabled**: SQLite berjalan pada mode `?mode=ro` dan DuckDB mengaktifkan `enable_external_access = false` serta memblokir fungsi pembaca file sewenang wenang.
* **XSS Protection**: Rendering diagram Mermaid menggunakan `securityLevel: "strict"` dan tidak mengevaluasi HTML mentah tak tepercaya.
* **Path Traversal & Quota Guard**: Semua endpoint berkas divalidasi dengan `Path.resolve()` + `is_relative_to()` serta batas ukuran berkas & total kuota.
* **CORS Whitelist, Rate Limiting, & Security Headers**: CORS terbatas pada domain resmi `zaa-ds.vercel.app` & `localhost:3000`, pelindung rate limit per IP, batas konkurensi Uvicorn, serta header HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, dan `Permissions-Policy`.

## Pelaporan Kerentanan
Jika kamu menemukan celah keamanan pada repositori **ZAA'DS**, mohon **jangan** mempublikasikan eksploit secara terbuka di Issue publik. Gunakan fitur **GitHub Security Advisories** pada tab **Security** di repositori `https://github.com/gauzamf22/ZAA-DS/security/advisories/new` agar perbaikan dapat segera dirilis.
