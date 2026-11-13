# Consola web de Tramitedoc: build estático (Vite) servido por nginx.
# Las variables APP__* se incrustan al compilar, así que van como build args:
#   docker build -t tramitedoc-gui \
#     --build-arg APP__API__URL=https://firma-api.example.gob.pe \
#     --build-arg APP__ZITADEL__ISSUER=https://zitadel.example.gob.pe \
#     --build-arg APP__ZITADEL__CLIENT_ID=... \
#     --build-arg APP__ZITADEL__PROJECT_ID=... .

FROM oven/bun:1.4.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
ARG APP__API__URL
ARG APP__ZITADEL__ISSUER
ARG APP__ZITADEL__CLIENT_ID
ARG APP__ZITADEL__PROJECT_ID
RUN bun run build

FROM nginx:1.27.5-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
