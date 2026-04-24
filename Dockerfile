FROM oven/bun:latest

WORKDIR /app

# Accept NPM_TOKEN as a build argument (Compatible with Coolify/EasyPanel)
ARG NPM_TOKEN

# Install dependencies
COPY package.json bun.lock ./

# Use BuildKit cache mount for Bun dependencies
RUN --mount=type=cache,target=/root/.bun/install/cache \
    if [ -n "$NPM_TOKEN" ]; then \
      echo "@3CorpDev:registry=https://npm.pkg.github.com" > .npmrc; \
      echo "//npm.pkg.github.com/:_authToken=${NPM_TOKEN}" >> .npmrc; \
    fi && \
    bun install --frozen-lockfile && \
    rm -f .npmrc

# Copy source and build
COPY . .
RUN bun run build

# Rsbuild preview default port is 4173
EXPOSE 4173

# Using internal preview server instead of Nginx
CMD ["bun", "run", "preview"]
