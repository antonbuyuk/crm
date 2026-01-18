#!/bin/bash

# Проверка наличия Docker
if command -v docker &> /dev/null; then
    echo "✓ Docker установлен"

    # Проверка новой версии (docker compose)
    if docker compose version &> /dev/null; then
        echo "✓ Используйте: docker compose up -d"
        DOCKER_CMD="docker compose"
    # Проверка старой версии (docker-compose)
    elif command -v docker-compose &> /dev/null; then
        echo "✓ Используйте: docker-compose up -d"
        DOCKER_CMD="docker-compose"
    else
        echo "⚠ Docker установлен, но docker-compose не найден"
        echo "  Попробуйте: docker compose up -d"
        DOCKER_CMD="docker compose"
    fi
else
    echo "✗ Docker не установлен"
    echo ""
    echo "Установите Docker Desktop:"
    echo "  Windows: https://www.docker.com/products/docker-desktop/"
    echo ""
    echo "Или используйте локальную установку PostgreSQL и Redis"
    exit 1
fi
