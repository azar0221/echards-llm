FROM node:20-slim

WORKDIR /app

# Install system dependencies required by onnxruntime
RUN apt-get update && apt-get install -y \
    libgomp1 \
    libc6 \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src
COPY docker/db/migrations ./migrations

RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/index.js"]
