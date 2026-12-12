#!/bin/sh
# Runs every linter in containers. Needs only Docker.
set -eu
cd "$(dirname "$0")/.."

compose() { docker compose -p leave-lint -f docker-compose.test.yml "$@"; }
compose build api-test web-test e2e
compose run --rm --no-deps api-test npm run lint
compose run --rm --no-deps web-test npm run lint
compose run --rm --no-deps e2e npm run lint
