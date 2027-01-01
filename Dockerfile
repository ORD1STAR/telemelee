FROM node:22-alpine AS construit
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=construit /app/dist ./dist
RUN mkdir -p data && chown node:node data
USER node
EXPOSE 2567
HEALTHCHECK --interval=30s --timeout=4s CMD wget -qO- http://127.0.0.1:2567/sante || exit 1
CMD ["node", "dist/server.mjs"]
