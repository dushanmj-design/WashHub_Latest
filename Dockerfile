# Multi-stage production Dockerfile for WashHub POS
# Optimized for lightweight production hosting, minimal image size, and fast caching

# ==========================================
# STAGE 1: Build Frontend & Backend Bundles
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies required for building
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Build both Vite frontend and Express server bundle into /dist
RUN npm run build

# ==========================================
# STAGE 2: Production Runtime Image
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Install curl for docker healthcheck probe
RUN apk add --no-cache curl

# Copy package manifests and install only production runtime dependencies
COPY package*.json ./
RUN npm install --omit=dev --ignore-scripts && npm cache clean --force

# Copy pre-compiled production assets and server bundle from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts

# Run container as non-root 'node' user for security
USER node

# Expose HTTP port
EXPOSE 3000

# Container health check probe targeting /api/health
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:${PORT}/api/health || exit 1

# Launch production server with bundled server.cjs
CMD ["node", "dist/server.cjs"]
