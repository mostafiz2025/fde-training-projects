#!/bin/sh
# Runs every test in containers. Needs only Docker; no .env file.
set -eu
cd "$(dirname "$0")/.."

random() { od -An -N24 -tx1 /dev/urandom | tr -d ' \n'; }
TEST_DB_PASSWORD=$(random)
TEST_JWT_SECRET=$(random)
TEST_SEED_PASSWORD=$(random)
export TEST_DB_PASSWORD TEST_JWT_SECRET TEST_SEED_PASSWORD

compose() { docker compose -p leave-test -f docker-compose.test.yml "$@"; }
# Removes only the containers this run created.
trap 'compose down --volumes --remove-orphans' EXIT

mkdir -p api/coverage web/coverage
compose build
compose run --rm api-test
compose run --rm web-test
compose run --rm e2e
