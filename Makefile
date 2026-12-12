all: install test

install:
	docker compose build

lint:
	npm --prefix api ci && npm --prefix api run lint
	npm --prefix web ci && npm --prefix web run lint
	npm --prefix e2e ci && npm --prefix e2e run lint

.PHONY: all install lint
