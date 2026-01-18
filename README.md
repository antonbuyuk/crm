# CRM System

CRM система для управления заказами тортов с интеграцией ботов (Telegram, WhatsApp, Instagram).

## Архитектура

Проект организован как монорепозиторий:

- `apps/front/` - Frontend на Nuxt 3
- `apps/server/` - Backend API Service на Node.js с файловой маршрутизацией

## Требования

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker (опционально, для локальной разработки) или Supabase (рекомендуется)

## Быстрый старт с Supabase и Railway

### 1. Настройка Supabase (База данных)

1. Создайте аккаунт на [Supabase](https://supabase.com)
2. Создайте новый проект
3. Перейдите в Settings → Database
4. Скопируйте Connection String (URI) - это ваш `DATABASE_URL`
5. Вставьте в `.env` файл:
   ```
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres?schema=public"
   ```

### 2. Настройка Railway (Деплой)

**Backend:**
1. Создайте аккаунт на [Railway](https://railway.app)
2. Создайте новый проект
3. Добавьте сервис из GitHub репозитория (или загрузите `apps/server/`)
4. Добавьте переменные окружения:
   - `DATABASE_URL` (из Supabase)
   - `JWT_SECRET`
   - `TELEGRAM_BOT_TOKEN` (если используете)
   - И другие переменные из `.env.example`
5. Railway автоматически определит `railway.json` и задеплоит

**Frontend:**
1. В том же проекте Railway добавьте еще один сервис для `apps/front/`
2. Добавьте переменные окружения:
   - `API_URL` (URL вашего backend сервиса на Railway)
3. Railway задеплоит frontend

### 3. Локальная разработка

1. Установите зависимости:
```bash
pnpm install
```

2. Настройте `.env` файл (используйте Supabase DATABASE_URL)

3. Примените миграции:
```bash
pnpm db:migrate
```

4. Запустите приложения:
```bash
pnpm dev
```

## Установка (локальная разработка с Docker)

Если хотите использовать локальный Docker:

1. Установите Docker Desktop: https://www.docker.com/products/docker-desktop/

2. Запустите базы данных:
```bash
pnpm docker:up
```

3. Примените миграции:
```bash
pnpm db:migrate
```

## Разработка

Запуск всех приложений:
```bash
pnpm dev
```

Запуск только frontend:
```bash
pnpm dev:front
```

Запуск только backend:
```bash
pnpm dev:server
```

## Сборка

```bash
pnpm build
```

## База данных

Prisma Studio:
```bash
pnpm db:studio
```

Генерация Prisma клиента:
```bash
pnpm db:generate
```

## Переменные окружения

Скопируйте `.env.example` в `.env` и настройте:

- `DATABASE_URL` - строка подключения к PostgreSQL (Supabase или локальная)
- `REDIS_URL` - строка подключения к Redis (опционально)
- `JWT_SECRET` - секретный ключ для JWT токенов
- `TELEGRAM_BOT_TOKEN` - токен Telegram бота
- `API_URL` - URL backend API (для frontend)

## Деплой на Railway

### Backend

1. Подключите репозиторий к Railway
2. Выберите папку `apps/server/`
3. Railway автоматически определит конфигурацию из `railway.json`
4. Добавьте переменные окружения
5. Railway автоматически задеплоит при каждом push в main

### Frontend

1. Добавьте новый сервис в Railway проект
2. Выберите папку `apps/front/`
3. Добавьте переменные окружения (особенно `API_URL`)
4. Railway задеплоит frontend

## Преимущества Supabase + Railway

- ✅ Не нужно настраивать Docker локально
- ✅ Автоматические бэкапы БД в Supabase
- ✅ Автоматический деплой при push в GitHub
- ✅ Масштабируемость
- ✅ Бесплатный тариф для начала разработки
- ✅ Prisma работает напрямую с Supabase PostgreSQL
