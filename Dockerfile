# Stage 1: Build frontend assets (if needed) - this app is static
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy backend source
COPY server.js ./
COPY db/ ./db/

# Stage 2: Production runtime
FROM node:20-alpine

RUN apk add --no-cache curl

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy built artifacts from builder
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/server.js ./
COPY --from=builder --chown=nodejs:nodejs /app/db ./db

# Copy frontend static files
COPY --chown=nodejs:nodejs index.html ./
COPY --chown=nodejs:nodejs styles.css ./
COPY --chown=nodejs:nodejs app.js ./
COPY --chown=nodejs:nodejs realtime.js ./
COPY --chown=nodejs:nodejs tests/ ./tests/
COPY --chown=nodejs:nodejs docs/ ./docs/
COPY --chown=nodejs:nodejs public/ ./public/

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

ENV NODE_ENV=production
CMD ["node", "server.js"]