FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY src ./src
COPY public ./public
COPY astro.config.mjs tsconfig.json ./
COPY scripts/check-site.mjs ./scripts/
ARG PUBLIC_GA_ID
ARG CI
RUN --mount=type=secret,id=github_token,env=GITHUB_TOKEN npm run build
RUN node scripts/check-site.mjs

FROM nginx:alpine
RUN apk upgrade --no-cache
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
EXPOSE 80
