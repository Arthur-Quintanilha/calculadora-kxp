FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# O Kit valida as variáveis ao compilar. Estes valores não vão para o processo
# em execução: o Cloud Run injeta os de .env.run.yaml na hora de subir.
RUN DATABASE_URL="postgres://build:build@127.0.0.1:5432/build" \
	ORIGIN="http://localhost:5173" \
	BETTER_AUTH_SECRET="build-time-placeholder-not-used-at-runtime" \
	npm run build
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "build"]
