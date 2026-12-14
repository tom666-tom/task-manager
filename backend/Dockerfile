FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production DB_PATH=/app/data/tasks.db
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir data && chown node data
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]