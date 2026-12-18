FROM node:24-bookworm-slim
WORKDIR /web
COPY package*.json ./
RUN --mount=type=secret,id=ca if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm","start"]
