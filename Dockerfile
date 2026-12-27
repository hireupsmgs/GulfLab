# Gulf Laboratories website: Vite build served by a small Node.js server (server.mjs).

# ---------- Build stage ----------
FROM node:26.14.0-alpine AS build
WORKDIR /app

# .npmrc carries the project's install rules. The Git hooks (husky) aren't needed in an image.
ENV HUSKY=0
COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .

# Optional PUBLIC settings (see .env.example), available to the commands below as environment
# variables. Vite writes them into the JavaScript at build time, so changing one means
# rebuilding the image. Never pass secrets here.
ARG VITE_API_BASE_URL
ARG VITE_QUOTE_API_URL
ARG VITE_CONTACT_API_URL
ARG VITE_CHAT_API_URL
ARG VITE_API_TIMEOUT_MS
ARG VITE_DEFAULT_LOCALE
ARG VITE_SITE_URL

RUN npm run build

# Saves the security headers and page list for the server, from the app's own sources.
RUN node server.mjs --prepare

# ---------- Production stage: only Node.js, the server and the built files ----------
FROM node:26.14.0-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/server.mjs ./
COPY --from=build /app/dist ./dist

# The files belong to root, so the server can read but never change them.
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
