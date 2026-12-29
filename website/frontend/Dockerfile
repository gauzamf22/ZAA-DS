FROM node:22-alpine AS builder
WORKDIR /repo

RUN corepack enable && corepack prepare pnpm@10.29.3 --activate

# Salin manifest pnpm lebih dulu agar layer cache optimal
COPY website/frontend/package.json website/frontend/pnpm-lock.yaml* ./website/frontend/
WORKDIR /repo/website/frontend
RUN pnpm install --frozen-lockfile || pnpm install

# Salin materi sumber dan source frontend
WORKDIR /repo
COPY README.md requirements.txt ./
COPY kurikulum ./kurikulum
COPY notebooks ./notebooks
COPY docs ./docs
COPY sql ./sql
COPY src ./src
COPY data/raw ./data/raw
COPY data/ara_practice ./data/ara_practice
COPY data/kaggle ./data/kaggle
COPY data/images_pcd ./data/images_pcd
COPY data/processed ./data/processed
COPY website/shared ./website/shared
COPY website/frontend ./website/frontend

WORKDIR /repo/website/frontend
ARG NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
ENV NEXT_PUBLIC_BACKEND_URL=${NEXT_PUBLIC_BACKEND_URL}
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_STANDALONE=true
RUN pnpm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /repo/website/frontend/.next/standalone ./
COPY --from=builder /repo/website/frontend/.next/static ./.next/static
COPY --from=builder /repo/website/frontend/public ./public
COPY --from=builder /repo/website/frontend/content ./content

EXPOSE 3000
CMD ["node", "server.js"]
