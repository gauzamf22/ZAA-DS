FROM node:22-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.29.3 --activate

COPY website/wa-bot/package.json website/wa-bot/pnpm-lock.yaml* ./
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod

COPY website/wa-bot/src ./src
COPY kurikulum /repo/kurikulum
COPY website/shared/quizzes /repo/website/shared/quizzes

RUN mkdir -p /app/auth_info /app/data

ENV SOURCE_ROOT=/repo \
    TZ=Asia/Jakarta \
    WA_AUTH_MODE=qr \
    PORT=3001

EXPOSE 3001

CMD ["node", "src/index.js"]
