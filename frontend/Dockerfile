FROM node:24-slim
WORKDIR /app

COPY package*.json ./
RUN npm ci

# next.js reads this while building, not while running
ENV BACKEND_URL=http://backend:4000
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
