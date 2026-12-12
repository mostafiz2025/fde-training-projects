FROM node:24-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium openssl ca-certificates \
  && apt-get clean
ENV CHROMIUM_PATH=/usr/bin/chromium
WORKDIR /app

FROM base AS build
# pdffonts and pdftotext, used by the letter tests only
RUN apt-get update && apt-get install -y --no-install-recommends poppler-utils && apt-get clean
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx prisma generate && npm run build

FROM base AS runtime
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY prisma ./prisma
RUN npx prisma generate
COPY --from=build /app/dist ./dist
COPY assets ./assets
USER node
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/prisma/seed.js && node dist/src/main.js"]
