all: install test

install:
	docker compose build

test:
	sh scripts/test.sh

lint:
	sh scripts/lint.sh

.PHONY: all install test lint
