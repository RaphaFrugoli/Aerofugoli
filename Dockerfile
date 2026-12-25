# Site pronto, só arquivos. Não há nada para montar: o nginx entrega a pasta "site" na porta 80.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site /usr/share/nginx/html
EXPOSE 80
