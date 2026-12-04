# Build args are required: Next bakes them in at build time (the rewrite target and the
# browser's WebSocket address), so the same image cannot be pointed elsewhere later.

FROM node:22-slim AS build
WORKDIR /app
ARG API_URL
ARG NEXT_PUBLIC_GRAPHQL_WS_URL
RUN test -n "$API_URL" && test -n "$NEXT_PUBLIC_GRAPHQL_WS_URL" \
  || (echo "API_URL and NEXT_PUBLIC_GRAPHQL_WS_URL build args are required" && exit 1)
ENV API_URL=$API_URL NEXT_PUBLIC_GRAPHQL_WS_URL=$NEXT_PUBLIC_GRAPHQL_WS_URL NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3001 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3001
CMD ["node", "server.js"]
