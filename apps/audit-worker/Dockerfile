FROM node:26-alpine AS deps
WORKDIR /app
RUN apk add --no-cache openssl libc6-compat python3 make g++
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/audit-worker/package.json ./apps/audit-worker/
COPY apps/web/package.json ./apps/web/
RUN npm ci

FROM node:26-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY apps/audit-worker ./apps/audit-worker
ENV AUDIT_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/medela_audit?schema=public
WORKDIR /app/apps/audit-worker
RUN node /app/node_modules/prisma/build/index.js generate --schema=prisma/schema.prisma
RUN npm run build

FROM node:26-alpine AS runtime
WORKDIR /app
RUN apk add --no-cache openssl libc6-compat
ENV NODE_ENV=production
ENV TZ=Asia/Jakarta
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/apps/audit-worker ./apps/audit-worker
COPY docker/audit-worker-entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]
