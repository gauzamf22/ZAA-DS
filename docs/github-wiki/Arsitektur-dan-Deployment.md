# Arsitektur dan Deployment

ZAA'DS memakai arsitektur hibrida 3 lapis agar tetap dapat dijalankan dengan GPU lokal, server cloud 24 jam, maupun mode luring di browser:

| Lapisan | Komponen | Alamat / Peran |
|---|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, Three.js, CodeMirror 6, KaTeX, Mermaid | `https://zaa-ds.vercel.app` |
| **Backend Cloud** | Klaster 2 Node FastAPI Python 3.13 + IPython Kernel + DuckDB + Polars | Railway (`ds-backend` & `ds-backend-2`) |
| **Basis Data** | Shared PostgreSQL (Users, Events, Hosted Competitions, Solution Blobs, Leaderboard, Announcements) + SQLite lokal | Railway PostgreSQL & `app_progress.db` |
| **Cadangan Browser** | Pyodide WASM & sql.js | Otomatis aktif saat server cloud tidak terjangkau |

## Menjalankan Secara Lokal dengan Docker
```bash
git clone https://github.com/gauzamf22/ZAA-DS.git
cd ZAA-DS/website
docker compose up -d --build
```
Frontend tersedia pada `http://localhost:3000` dan backend pada `http://localhost:8000`.
