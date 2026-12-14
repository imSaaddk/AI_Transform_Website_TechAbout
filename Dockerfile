# Builds the website, then runs the API and serves the built website from one container.
# Used by Hugging Face Spaces (Docker SDK), which expects the app on port 7860.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=7860
COPY backend/package.json backend/package-lock.json ./backend/
RUN cd backend && npm ci --omit=dev --no-audit --no-fund
COPY backend/src ./backend/src
COPY backend/test ./backend/test
COPY backend/data ./backend/data
COPY --from=build /app/dist ./dist
EXPOSE 7860
USER node
CMD ["node", "backend/src/server.js"]
