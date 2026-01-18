import { Express } from 'express'
import { readdir, stat } from 'fs/promises'
import { join, dirname, extname, basename } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

interface RouteFile {
  path: string
  method: string
  handler: (req: any, res: any) => Promise<any> | any
}

/**
 * Парсит имя файла и извлекает HTTP метод и путь
 * Примеры:
 * - login.post.ts -> POST /api/auth/login
 * - index.get.ts -> GET /api/orders
 * - [id].delete.ts -> DELETE /api/orders/:id
 */
function parseRouteFile(filePath: string, basePath: string): RouteFile | null {
  const fileName = basename(filePath, extname(filePath))
  const relativePath = filePath.replace(basePath, '').replace(/\\/g, '/')
  const dir = dirname(relativePath).replace(/^\./, '')

  // Извлекаем метод из имени файла
  const methodMatch = fileName.match(/\.(get|post|put|patch|delete|head|options)$/i)
  if (!methodMatch) {
    return null
  }

  const method = methodMatch[1].toUpperCase()
  let routeName = fileName.replace(/\.(get|post|put|patch|delete|head|options)$/i, '')

  // Обработка index файлов
  if (routeName === 'index') {
    routeName = ''
  }

  // Обработка динамических параметров [id] -> :id
  routeName = routeName.replace(/\[(\w+)\]/g, ':$1')

  // Формируем полный путь
  let fullPath = '/api'
  if (dir && dir !== '/') {
    fullPath += dir
  }
  if (routeName) {
    fullPath += '/' + routeName
  }
  // Убираем двойные слеши
  fullPath = fullPath.replace(/\/+/g, '/')

  return {
    path: fullPath,
    method,
    handler: async () => {
      const module = await import(filePath)
      return module.default || module
    },
  }
}

/**
 * Рекурсивно сканирует папку api/ и регистрирует маршруты
 */
async function scanRoutes(dir: string, basePath: string): Promise<RouteFile[]> {
  const routes: RouteFile[] = []
  const entries = await readdir(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)

    if (entry.isDirectory()) {
      const subRoutes = await scanRoutes(fullPath, basePath)
      routes.push(...subRoutes)
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      const route = parseRouteFile(fullPath, basePath)
      if (route) {
        routes.push(route)
      }
    }
  }

  return routes
}

/**
 * Настраивает файловую маршрутизацию для Express
 */
export async function setupRoutes(app: Express) {
  const apiDir = join(__dirname, '../api')
  const basePath = apiDir

  try {
    const routes = await scanRoutes(apiDir, basePath)

    for (const route of routes) {
      const handler = await route.handler()
      const handlerFn = typeof handler === 'function' ? handler : handler.default || handler

      if (typeof handlerFn !== 'function') {
        console.warn(`Route ${route.method} ${route.path} does not export a function`)
        continue
      }

      // Регистрируем маршрут
      switch (route.method) {
        case 'GET':
          app.get(route.path, handlerFn)
          break
        case 'POST':
          app.post(route.path, handlerFn)
          break
        case 'PUT':
          app.put(route.path, handlerFn)
          break
        case 'PATCH':
          app.patch(route.path, handlerFn)
          break
        case 'DELETE':
          app.delete(route.path, handlerFn)
          break
        case 'HEAD':
          app.head(route.path, handlerFn)
          break
        case 'OPTIONS':
          app.options(route.path, handlerFn)
          break
      }

      console.log(`Registered: ${route.method} ${route.path}`)
    }
  } catch (error) {
    console.error('Error setting up routes:', error)
  }
}
