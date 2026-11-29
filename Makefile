# Сайт:    make up     -> http://localhost:8116
# Админка: make admin  -> http://localhost:8117
#
# Для сервера с доменом адреса админки можно переопределить:
#   make admin ADMIN_API_URL=https://example.ru ADMIN_ORIGINS=https://admin.example.ru

COMPOSE := docker compose
ADMIN_API_URL ?= http://localhost:8116
ADMIN_ORIGINS ?= http://localhost:8117,http://127.0.0.1:8117
export ADMIN_API_URL ADMIN_ORIGINS

.PHONY: help up admin all build down restart logs ps migrate backup shell

help:
	@echo "make up       — собрать и запустить сайт (прокси, бэкенд, фронт) на :8116"
	@echo "make admin    — собрать и запустить админку на :8117"
	@echo "make all      — сайт и админка"
	@echo "make build    — только собрать образы"
	@echo "make down     — остановить всё"
	@echo "make restart  — перезапустить"
	@echo "make logs     — логи (make logs s=back — одного сервиса)"
	@echo "make ps       — статус контейнеров"
	@echo "make migrate  — применить миграции вручную"
	@echo "make backup   — скопировать базу в ./backups"

up:
	$(COMPOSE) up -d --build proxy
	@echo "Сайт: http://localhost:8116"

admin:
	$(COMPOSE) --profile admin up -d --build admin
	@echo "Админка: http://localhost:8117"

all: up admin

build:
	$(COMPOSE) --profile admin build

down:
	$(COMPOSE) --profile admin down

restart: down all

logs:
	$(COMPOSE) --profile admin logs -f --tail=100 $(s)

ps:
	$(COMPOSE) --profile admin ps

migrate:
	$(COMPOSE) exec back python migrate.py

backup:
	@mkdir -p backups
	$(COMPOSE) cp back:/app/data/database backups/database-$$(date +%Y%m%d-%H%M%S)
	@ls -1t backups | head -1

shell:
	$(COMPOSE) exec back sh