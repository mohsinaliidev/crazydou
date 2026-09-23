FROM node:22-alpine

RUN apk add --no-cache chromium

ENV CHROME_PATH=/usr/bin/chromium-browser

WORKDIR /app
COPY package.json .
RUN npm install --omit=dev

COPY server.js .

EXPOSE 5003
CMD ["node", "server.js"]
