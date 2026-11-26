.PHONY: help env install install-backend install-frontend test test-backend test-frontend test-e2e test-all playwright-install lint lint-backend lint-frontend format format-backend format-frontend format-check format-check-backend format-check-frontend check run frontend-dev frontend-build db-up db-down db-upgrade db-migration db-current docker-up docker-down docker-logs

-include .env
export DATABASE_URL CORS_ORIGINS VITE_API_URL

BACKEND_DIR := backend
FRONTEND_DIR := frontend
POETRY := cd $(BACKEND_DIR) && poetry
NPM := cd $(FRONTEND_DIR) && npm

ifeq ($(OS),Windows_NT)
CRIAR_ENV := if not exist .env copy .env.example .env
else
CRIAR_ENV := test -f .env || cp .env.example .env
endif

help:
	@echo "make env                 - cria o .env a partir do .env.example"
	@echo "make install             - instala as dependencias do backend e do frontend"
	@echo "make test                - executa os testes do backend e do frontend"
	@echo "make lint                - verifica o codigo (Ruff e Biome)"
	@echo "make format              - formata o codigo (Ruff e Biome)"
	@echo "make format-check        - verifica a formatacao"
	@echo "make check               - testes + lint + formatacao"
	@echo "make run                 - inicia a API em modo desenvolvimento"
	@echo "make frontend-dev        - inicia o frontend em modo desenvolvimento"
	@echo "make frontend-build      - gera o build de producao do frontend"
	@echo "make db-up               - sobe so o PostgreSQL no Docker"
	@echo "make db-down             - para os containers"
	@echo "make db-upgrade          - aplica as migracoes"
	@echo "make db-migration msg=.. - gera uma migracao"
	@echo "make db-current          - mostra a revisao atual do banco"
	@echo "make docker-up           - sobe a aplicacao completa com Docker Compose"
	@echo "make docker-down         - para todos os containers"
	@echo "make docker-logs         - acompanha os logs dos containers"
	@echo "make test-e2e            - executa o teste E2E (frontend + API real)"
	@echo "make test-all            - executa todos os testes, incluindo o E2E"
	@echo "make playwright-install  - instala o Chromium usado no E2E"

env:
	@$(CRIAR_ENV)

install: install-backend install-frontend

install-backend:
	$(POETRY) install

install-frontend:
	$(NPM) ci

test: test-backend test-frontend

test-backend:
	$(POETRY) run python -m pytest tests/unit tests/integration

test-frontend:
	$(NPM) test

test-e2e:
	$(NPM) run test:e2e

test-all: test test-e2e

playwright-install:
	$(NPM) exec -- playwright install chromium

lint: lint-backend lint-frontend

lint-backend:
	$(POETRY) run ruff check .

lint-frontend:
	$(NPM) run lint

format: format-backend format-frontend

format-backend:
	$(POETRY) run ruff check --select I --fix .
	$(POETRY) run ruff format .

format-frontend:
	$(NPM) run format

format-check: format-check-backend format-check-frontend

format-check-backend:
	$(POETRY) run ruff format --check .

format-check-frontend:
	$(NPM) run format:check

check: test lint format-check

run:
	$(POETRY) run uvicorn app.main:app --reload --app-dir src

frontend-dev:
	$(NPM) run dev

frontend-build:
	$(NPM) run build

db-up: env
	docker compose up -d db

db-down:
	docker compose down

db-upgrade:
	$(POETRY) run alembic upgrade head

db-migration:
	$(POETRY) run alembic revision --autogenerate -m "$(msg)"

db-current:
	$(POETRY) run alembic current

docker-up: env
	docker compose up -d --build

docker-down:
	docker compose down

docker-logs:
	docker compose logs -f