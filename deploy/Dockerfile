# Этап 1: Сборка статики
FROM python:3.12-alpine AS build
WORKDIR /docs

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdocs build --site-dir /docs/site

# Этап 2: Раздача через Nginx
FROM nginx:alpine
COPY --from=build /docs/site /usr/share/nginx/html
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
