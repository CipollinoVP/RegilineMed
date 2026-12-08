# --- сборка ---
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# "/" — сайт ходит в API по относительным путям через тот же прокси
ARG VITE_API_URL=/
ENV VITE_API_URL=${VITE_API_URL}
# Ключ карты: .env в образ не копируется (.dockerignore), поэтому передаётся аргументом сборки
ARG GOOGLE_API_KEY=
ENV GOOGLE_API_KEY=${GOOGLE_API_KEY}
RUN npm run build

# --- раздача статики ---
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
