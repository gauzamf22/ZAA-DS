FROM node:22-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.29.3 --activate

COPY website/wa-bot/package.json ./
RUN pnpm install --prod

COPY website/wa-bot/src ./src
COPY kurikulum /repo/kurikulum
COPY website/shared/quizzes /repo/website/shared/quizzes

ENV SOURCE_ROOT=/repo \
    TZ=Asia/Jakarta

CMD ["node", "src/index.js"]
