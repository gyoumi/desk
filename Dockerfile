FROM node:22.16.0-slim

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

ENV HOST=0.0.0.0
ENV PORT=3847
EXPOSE 3847

CMD ["npx", "tsx", "server.ts"]
