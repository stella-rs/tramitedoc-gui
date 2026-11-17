# Web console static export served by nginx; APP__* are embedded at build time, so pass them as --build-arg.

FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG APP__API__URL
ARG APP__ZITADEL__ISSUER
ARG APP__ZITADEL__CLIENT_ID
ARG APP__ZITADEL__PROJECT_ID
RUN pnpm build

FROM nginx:1.27.5-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
