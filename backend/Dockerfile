FROM node:24-slim
WORKDIR /app

# fonts for text drawn on images
RUN apt-get update && apt-get install -y --no-install-recommends fontconfig fonts-liberation fonts-noto-core fonts-noto-color-emoji && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 4000
CMD ["npm", "start"]
