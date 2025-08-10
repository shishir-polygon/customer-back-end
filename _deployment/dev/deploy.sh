#!/usr/bin/env sh

set -e

BUILD=${BUILD:-0}
DEV=${DEV:-0}
PROJECT_NAME='panda-customer-backend'
COMPOSE_FILE='docker-compose.yml'

docker-compose down
docker system prune -f
# docker images --no-trunc --format '{{.ID}}' | xargs docker rmi
docker-compose up --build -d