FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY server/index.js ./server/index.js
RUN mkdir -p ./server/storage

EXPOSE 3001

CMD ["node", "server/index.js"]
