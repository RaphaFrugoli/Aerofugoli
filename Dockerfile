# Receita de montagem usada pelo EasyPanel (Build: Dockerfile).
# Etapa 1: instala e monta o site. Etapa 2: roda o servidor na porta 80.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN node -v && npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=80 \
    DATA_DIR=/data \
    SEED_DIR=/app/seed
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY seed ./seed
# Fotos, vídeos e textos ficam em /data. No EasyPanel, ligue um volume nesse caminho.
RUN mkdir -p /data
EXPOSE 80
CMD ["node", "./dist/server/entry.mjs"]
