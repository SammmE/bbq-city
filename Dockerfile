FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY website/package.json website/package-lock.json ./website/
RUN npm ci --prefix website
COPY game ./game
COPY website/build.mjs website/web.js ./website/
RUN npm run build --prefix website

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY website/package.json website/package-lock.json ./website/
RUN npm ci --omit=dev --prefix website && npm cache clean --force
COPY website/server.mjs ./website/
COPY --from=build /app/build ./build
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:8080/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "website/server.mjs"]
