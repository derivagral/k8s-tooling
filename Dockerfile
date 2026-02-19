FROM node:22-bookworm-slim

WORKDIR /srv/app

COPY app/package.json ./package.json
RUN npm install --omit=dev

COPY app/src ./src

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080
CMD ["npm", "start"]
