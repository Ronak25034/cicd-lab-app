FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY src ./src

ARG APP_VERSION=development

ENV NODE_ENV=production
ENV APP_VERSION=${APP_VERSION}
ENV PORT=3000

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]