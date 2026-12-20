.PHONY: help install env lint lint-fix test build up down logs db migrate seed

help:
	@echo "make install   install backend and frontend dependencies"
	@echo "make test      run backend and frontend tests with coverage (no database needed)"
	@echo "make lint      run all linters"
	@echo "make build     build backend and frontend"
	@echo "make env       create .env from .env.example if it does not exist"
	@echo "make up        start database, API and web with Docker Compose"
	@echo "make down      stop everything"
	@echo "make db        start only the database"
	@echo "make migrate   apply database migrations (needs DATABASE_URL, see .env.example)"
	@echo "make seed      load demo users and leads (needs DATABASE_URL)"

install:
	npm --prefix backend ci
	npm --prefix frontend ci

env:
	node -e "const fs=require('fs');if(!fs.existsSync('.env')){fs.copyFileSync('.env.example','.env');console.log('Created .env from .env.example')}else{console.log('.env already exists')}"

lint:
	npm --prefix backend run lint
	npm --prefix frontend run lint

lint-fix:
	npm --prefix backend run lint:fix
	npm --prefix frontend run lint:fix

test:
	npm --prefix backend test
	npm --prefix frontend test

build:
	npm --prefix backend run build
	npm --prefix frontend run build

up: env
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f

db: env
	docker compose up -d db

migrate:
	npm --prefix backend run prisma:migrate

seed:
	npm --prefix backend run prisma:seed
