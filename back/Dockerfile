FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

# База (SQLite) и фото товаров живут в томах, смонтированных в эти папки
RUN useradd --create-home --uid 1000 app \
    && mkdir -p /app/data /app/media \
    && chown -R app:app /app/data /app/media \
    && chmod +x /app/docker-entrypoint.sh

USER app

ENV DATABASE=sqlite:////app/data/database

EXPOSE 1106

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:1106/api/get_products/all', timeout=4)" || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
