# Build a partir da raiz do workspace (usa o pnpm-lock.yaml do monorepo).
# node:24-alpine já traz a libssl.so.3 que o engine musl do Prisma usa, então
# não precisa instalar openssl (o node:24-slim não tem libssl).
FROM node:24-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.33.2 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY api/package.json ./api/
# o schema precisa existir antes do install: o postinstall roda prisma generate
COPY api/prisma ./api/prisma

# Dependências completas e o build da API. O compose local usa este target,
# porque roda o seed e o tsx watch.
FROM base AS dev
RUN pnpm install --filter api --frozen-lockfile
COPY api/tsconfig.json ./api/
COPY api/src ./api/src
WORKDIR /app/api
RUN pnpm build
EXPOSE 3333
CMD ["sh", "-c", "pnpm prisma migrate deploy && node dist/server.js"]

# Só as dependências de produção. O prisma é dependência de runtime porque o
# container aplica as migrations ao subir; o postinstall gera o client aqui.
FROM base AS prod-deps
RUN pnpm install --filter api --frozen-lockfile --prod

FROM node:24-alpine
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/api/node_modules ./api/node_modules
COPY --from=dev /app/api/dist ./api/dist
COPY api/package.json ./api/package.json
COPY api/prisma ./api/prisma
WORKDIR /app/api
EXPOSE 3333
# Aplica as migrations pendentes antes de subir, para o deploy não depender de passo manual.
# O compose local usa o target dev e sobrescreve este comando (seed + tsx watch).
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
