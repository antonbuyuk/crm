# Настройка переменных окружения

## Структура .env файлов

В проекте используется следующая структура переменных окружения:

```
crm/
├── .env.example              # Общие переменные (для справки)
├── apps/
│   ├── server/
│   │   ├── .env.example      # Backend переменные
│   │   └── .env              # Создайте этот файл для локальной разработки
│   └── front/
│       ├── .env.example      # Frontend переменные
│       └── .env              # Создайте этот файл для локальной разработки
```

## Быстрая настройка

### 1. Backend (apps/server)

```bash
cd apps/server
cp .env.example .env
# Отредактируйте .env и заполните значения
```

**Обязательные переменные:**
- `DATABASE_URL` - строка подключения к PostgreSQL (Supabase или локальная)
- `JWT_SECRET` - секретный ключ для JWT токенов (минимум 32 символа)
- `FRONTEND_URL` - URL frontend приложения (для CORS)

**Опциональные:**
- `TELEGRAM_BOT_TOKEN` - если используете Telegram бота
- `REDIS_URL` - если используете Redis
- `GROK_API_KEY` - API ключ для Grok (xAI) - для AI функций ботов
- `GROK_MODEL` - модель Grok (по умолчанию `grok-beta`)

### 2. Frontend (apps/front)

```bash
cd apps/front
cp .env.example .env
# Отредактируйте .env и заполните значения
```

**Обязательные переменные:**
- `API_URL` - URL backend API (например: `http://localhost:3001`)

## Для локальной разработки

### Вариант A: С Supabase

1. Создайте проект на [Supabase](https://supabase.com)
2. Получите `DATABASE_URL` из Settings → Database
3. Добавьте в `apps/server/.env`:
   ```
   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?schema=public"
   ```

### Вариант B: С локальным Docker

1. Запустите Docker:
   ```bash
   pnpm docker:up
   ```
2. Используйте в `apps/server/.env`:
   ```
   DATABASE_URL="postgresql://crm_user:crm_password@localhost:5432/crm_db?schema=public"
   ```

## Для деплоя на Railway

Railway использует переменные окружения из своего Dashboard:

1. Перейдите в настройки сервиса → **Variables**
2. Добавьте все переменные из `apps/server/.env.example`
3. Для frontend добавьте переменные из `apps/front/.env.example`

**Важно:** В Railway не нужно создавать `.env` файлы - все настраивается через Dashboard.

## Безопасность

- ✅ `.env` файлы добавлены в `.gitignore` - они не попадут в репозиторий
- ✅ `.env.example` файлы содержат только шаблоны без реальных значений
- ✅ Никогда не коммитьте `.env` файлы с реальными секретами
- ✅ Для production используйте переменные окружения платформы (Railway, Vercel и т.д.)

## Проверка переменных

### Backend
```bash
cd apps/server
# Проверьте что .env загружается
node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL ? 'OK' : 'MISSING')"
```

### Frontend
Nuxt автоматически загружает переменные из `.env` файла. Проверьте в браузере:
```javascript
// В компоненте
const config = useRuntimeConfig()
console.log(config.public.apiUrl)
```
