# STAGE 1: Dapur Kotor (Install Dependencies)
FROM node:24-slim AS deps
RUN apt-get update && apt-get install -y openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# STAGE 2: Proses Memasak (Build)
FROM node:24-slim AS builder
RUN apt-get update && apt-get install -y openssl
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# STAGE 3: Ruang Saji (Production Server yang Sangat Ringan)
FROM node:24-slim AS runner
RUN apt-get update && apt-get install -y openssl
WORKDIR /app
ENV NODE_ENV production

COPY --from=builder /app/prisma.config.ts ./

# Hanya menyalin file yang benar-benar dibutuhkan untuk produksi
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules

# Buka port internal Next.js
EXPOSE 3000
ENV PORT 3000
#ENV HOSTNAME "0.0.0.0"

# Jalankan server standalone (Bukan npm start)
CMD ["node", "server.js"]