#!/bin/sh
set -e

mkdir -p /app/data /app/media

# Создаёт базу при первом запуске и применяет новые миграции
python migrate.py

# Бэкенд доступен только из внутренней сети compose, поэтому доверяем
# заголовкам X-Forwarded-* от прокси: так лимиты заявок и входа считаются
# по реальным IP посетителей, а не по IP прокси.
exec uvicorn main:app \
    --host 0.0.0.0 \
    --port 1106 \
    --proxy-headers \
    --forwarded-allow-ips="*"
