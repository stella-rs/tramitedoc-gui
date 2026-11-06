# Consola web de Tramitedoc: build estático (Vite) servido por nginx.
# Las variables VITE_* se incrustan al compilar, así que van como build args:
#   docker build -t tramitedoc-gui \
#     --build-arg VITE_API_URL=https://firma-api.example.gob.pe \
#     --build-arg VITE_ZITADEL_ISSUER=https://zitadel.example.gob.pe \
#     --build-arg VITE_ZITADEL_CLIENT_ID=... \
#     --build-arg VITE_ZITADEL_PROJECT_ID=... .

FROM oven/bun:1.4.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
ARG VITE_API_URL
ARG VITE_ZITADEL_ISSUER
ARG VITE_ZITADEL_CLIENT_ID
ARG VITE_ZITADEL_PROJECT_ID
RUN bun run build

FROM nginx:1.27.5-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
