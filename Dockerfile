# Receita de montagem usada pelo EasyPanel (Build: Dockerfile).
# Etapa 1: gera o site com Node. Etapa 2: entrega as páginas com nginx na porta 80.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN node -v && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
