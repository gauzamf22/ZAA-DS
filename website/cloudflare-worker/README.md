# ZAA'DS Cloudflare Edge Image Compressor

Cloudflare Worker menggunakan binding native `env.IMAGES` untuk mengompresi gambar unggahan Workspace (maksimal **5 MB**, skala turun otomatis ke **1280 px**, format **WebP** kualitas 78) sebelum diteruskan ke FastAPI Backend (`ds-backend` / `ds-backend-2` di Railway).

## Cara Deploy (1 Menit)

```bash
cd website/cloudflare-worker
pnpm install
pnpm dlx wrangler login
pnpm dlx wrangler deploy
```

Setelah deploy selesai, salin URL Worker (misalnya `https://zaads-image-compressor.<subdomain>.workers.dev`) dan pasang di Environment Variable Vercel:

```
NEXT_PUBLIC_CLOUDFLARE_IMAGE_WORKER_URL=https://zaads-image-compressor.<subdomain>.workers.dev
```
