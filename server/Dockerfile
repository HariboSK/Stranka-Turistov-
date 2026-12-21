FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY server ./server
COPY public/IMG ./public/IMG

EXPOSE 3001
CMD ["node", "server/index.js"]
