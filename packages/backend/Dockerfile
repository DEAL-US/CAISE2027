# We use a multi-stage approach to keep our final image as small as possible
# without complicating a lot the build process on the trimming phases.
FROM node:lts AS build

WORKDIR /app
COPY . .
RUN git clean -fxd || true

# Node 25+ no longer bundles corepack, and node:lts follows the newest LTS
RUN npm install -g corepack@0.36.0 \
    && corepack pnpm ci --prod --filter @caise2027-website/backend...

FROM node:lts-slim

WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared ./packages/shared
COPY --from=build /app/packages/backend ./packages/backend

WORKDIR /app/packages/backend
# OpenSSL is needed for Prisma
RUN rm -rf eslint.config.ts tsconfig.json seeds sample.env Dockerfile \
    && apt update \
    && apt install -y openssl curl \
    && rm -rf /var/lib/apt/lists/{*,.*} /var/cache/apt/archives/{*,.*}

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD ["curl", "-f", "-s", "http://127.0.0.1:3000/ping"]
ENV PATH=/app/node_modules/.bin:$PATH
ENTRYPOINT ["sh", "-c", "prisma generate && prisma migrate deploy && exec node ./src/app.ts"]
