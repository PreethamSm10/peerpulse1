# syntax=docker/dockerfile:1.7
# PeerPulse container image: multi-stage build, small non-root runtime.

# ---- Stage 1: install dependencies (cached while the lockfile is unchanged) ----
FROM node:24-bookworm-slim AS deps
WORKDIR /app
RUN npm install -g bun@1.4.5
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# ---- Stage 2: build a standalone Node server ----
FROM deps AS build
WORKDIR /app
COPY . .
# The hosted app targets the edge runtime; the container targets plain Node.
ENV NITRO_PRESET=node-server
RUN bun run build

# ---- Stage 3: runtime (only the built output, no source, no dev dependencies) ----
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/api/public/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", ".output/server/index.mjs"]
