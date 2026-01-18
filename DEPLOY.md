# Инструкция по деплою на Railway и Supabase

## Шаг 1: Настройка Supabase

1. Перейдите на [supabase.com](https://supabase.com) и создайте аккаунт
2. Создайте новый проект
3. Дождитесь завершения создания проекта (обычно 1-2 минуты)
4. Перейдите в **Settings → Database**
5. Найдите секцию **Connection string** → **URI**
6. Скопируйте строку подключения (она выглядит так):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
   ```
7. Добавьте `?schema=public` в конец:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres?schema=public
   ```

## Шаг 2: Применение миграций в Supabase

### Вариант A: Через Prisma CLI (локально)

1. Создайте `.env` файл в корне проекта:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres?schema=public"
   ```

2. Примените миграции:
   ```bash
   cd apps/server
   pnpm db:migrate:dev
   ```

### Вариант B: Через Supabase SQL Editor

1. Перейдите в **SQL Editor** в Supabase
2. Выполните SQL команды из `apps/server/prisma/migrations/` (если они уже созданы)

## Шаг 3: Деплой Backend на Railway

1. Перейдите на [railway.app](https://railway.app) и создайте аккаунт
2. Создайте новый проект
3. Нажмите **New** → **GitHub Repo** (или **Deploy from GitHub repo**)
4. Выберите ваш репозиторий
5. Railway спросит, какую папку использовать - выберите **apps/server**
6. Railway автоматически определит конфигурацию из `railway.json`

### Настройка переменных окружения в Railway:

1. Перейдите в настройки сервиса → **Variables**
2. Добавьте следующие переменные:

   ```
   DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?schema=public
   JWT_SECRET=your-very-secret-jwt-key-change-this
   JWT_EXPIRES_IN=7d
   NODE_ENV=production
   API_PORT=3001
   FRONTEND_URL=https://your-frontend-domain.com
   TELEGRAM_BOT_TOKEN=your-telegram-bot-token
   ```

3. Railway автоматически задеплоит приложение

### Получение URL вашего backend:

После деплоя Railway предоставит URL вида: `https://your-app.up.railway.app`

## Шаг 4: Деплой Frontend на Railway

1. В том же проекте Railway нажмите **New** → **GitHub Repo**
2. Выберите тот же репозиторий
3. Выберите папку **apps/front**
4. Railway автоматически определит Nuxt приложение

### Настройка переменных окружения для Frontend:

1. Перейдите в настройки frontend сервиса → **Variables**
2. Добавьте:

   ```
   API_URL=https://your-backend-url.up.railway.app
   NODE_ENV=production
   ```

3. Railway задеплоит frontend

## Шаг 5: Настройка доменов (опционально)

### Backend:
1. В настройках backend сервиса → **Settings** → **Generate Domain**
2. Railway создаст домен вида `your-app.up.railway.app`
3. Обновите `FRONTEND_URL` в переменных окружения backend

### Frontend:
1. В настройках frontend сервиса → **Settings** → **Generate Domain**
2. Обновите `API_URL` в переменных окружения frontend на новый backend URL

## Шаг 6: Настройка Redis (опционально)

Если нужен Redis:

1. В Railway проекте нажмите **New** → **Database** → **Add Redis**
2. Railway создаст Redis инстанс
3. Скопируйте `REDIS_URL` из настроек Redis сервиса
4. Добавьте `REDIS_URL` в переменные окружения backend

## Автоматический деплой

Railway автоматически деплоит при каждом push в ветку `main` (или ту, которую вы настроили).

## Мониторинг

- **Railway Dashboard**: Просмотр логов, метрик, переменных окружения
- **Supabase Dashboard**: Просмотр данных БД, выполнение SQL запросов, мониторинг

## Обновление базы данных

При изменении Prisma схемы:

1. Создайте новую миграцию локально:
   ```bash
   cd apps/server
   pnpm db:migrate:dev --name your_migration_name
   ```

2. Примените миграцию в Supabase:
   ```bash
   pnpm db:migrate
   ```
   (использует `DATABASE_URL` из `.env`)

Или через Railway:
1. Добавьте `DATABASE_URL` в переменные окружения Railway
2. Запустите команду в Railway:
   ```bash
   pnpm db:migrate
   ```

## Troubleshooting

### Проблема: Миграции не применяются
- Убедитесь, что `DATABASE_URL` правильный
- Проверьте, что пароль в URL правильно экранирован (особые символы должны быть URL-encoded)

### Проблема: Backend не запускается
- Проверьте логи в Railway Dashboard
- Убедитесь, что все переменные окружения установлены
- Проверьте, что `DATABASE_URL` доступен из Railway

### Проблема: Frontend не может подключиться к Backend
- Проверьте `API_URL` в переменных окружения frontend
- Убедитесь, что backend сервис запущен и доступен
- Проверьте CORS настройки в backend
