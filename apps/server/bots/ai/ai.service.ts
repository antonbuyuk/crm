import type { BotType } from '@prisma/client'
import OpenAI from 'openai'

export interface AIResponse {
  content: string
  intent?: string
  entities?: Record<string, any>
}

// Инициализация Grok клиента (xAI использует OpenAI-совместимый API)
function getGrokClient() {
  const apiKey = process.env.GROK_API_KEY
  const baseURL = process.env.GROK_API_URL || 'https://api.x.ai/v1'

  if (!apiKey) {
    return null
  }

  return new OpenAI({
    apiKey,
    baseURL,
  })
}

export const aiService = {
  /**
   * Обрабатывает сообщение через Grok AI и генерирует ответ
   */
  async processMessage(
    content: string,
    botType: BotType,
    customerHistory?: string[]
  ): Promise<AIResponse> {
    const prompt = this.buildPrompt(content, botType, customerHistory)
    const response = await this.generateResponse(prompt)

    return {
      content: response,
      intent: this.extractIntent(content),
      entities: this.extractEntities(content),
    }
  },

  /**
   * Извлекает информацию о заказе из сообщения через Grok
   */
  async extractOrderInfo(content: string): Promise<{
    productName?: string
    quantity?: number
    deliveryDate?: Date
    notes?: string
  }> {
    const client = getGrokClient()

    if (!client) {
      // Fallback на простую логику если API не настроен
      const productMatch = content.match(/торт|птичье молоко/i)
      const quantityMatch = content.match(/(\d+)\s*(шт|штук|кусочков?)/i)
      const dateMatch = content.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/)

      return {
        productName: productMatch ? 'Птичье молоко' : undefined,
        quantity: quantityMatch ? parseInt(quantityMatch[1]) : undefined,
        deliveryDate: dateMatch ? new Date(`${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`) : undefined,
        notes: content,
      }
    }

    try {
      const extractionPrompt = `Извлеки информацию о заказе из следующего сообщения клиента. Верни JSON с полями:
- productName: название продукта (если упоминается торт "Птичье молоко")
- quantity: количество (число)
- deliveryDate: дата доставки в формате YYYY-MM-DD (если указана)
- notes: дополнительные заметки

Сообщение: "${content}"

Верни только валидный JSON, без дополнительного текста.`

      const response = await client.chat.completions.create({
        model: process.env.GROK_MODEL || 'grok-beta',
        messages: [
          {
            role: 'system',
            content: 'Ты помощник для извлечения структурированных данных из сообщений. Всегда возвращай только валидный JSON.',
          },
          {
            role: 'user',
            content: extractionPrompt,
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      })

      const jsonContent = response.choices[0]?.message?.content
      if (jsonContent) {
        const extracted = JSON.parse(jsonContent)
        return {
          productName: extracted.productName || (content.match(/торт|птичье молоко/i) ? 'Птичье молоко' : undefined),
          quantity: extracted.quantity ? parseInt(extracted.quantity) : undefined,
          deliveryDate: extracted.deliveryDate ? new Date(extracted.deliveryDate) : undefined,
          notes: extracted.notes || content,
        }
      }
    } catch (error: any) {
      console.error('[AI] Error extracting order info:', error.message)
    }

    // Fallback на простую логику
    const productMatch = content.match(/торт|птичье молоко/i)
    const quantityMatch = content.match(/(\d+)\s*(шт|штук|кусочков?)/i)
    const dateMatch = content.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/)

    return {
      productName: productMatch ? 'Птичье молоко' : undefined,
      quantity: quantityMatch ? parseInt(quantityMatch[1]) : undefined,
      deliveryDate: dateMatch ? new Date(`${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`) : undefined,
      notes: content,
    }
  },

  /**
   * Строит промпт для AI
   */
  private buildPrompt(
    content: string,
    botType: BotType,
    customerHistory?: string[]
  ): string {
    let prompt = `You are a helpful assistant for a cake ordering service. `
    prompt += `The customer is ordering "Птичье молоко" cakes. `
    prompt += `Respond in a friendly and professional manner. `

    if (customerHistory && customerHistory.length > 0) {
      prompt += `\n\nPrevious conversation:\n${customerHistory.slice(-5).join('\n')}`
    }

    prompt += `\n\nCustomer message: ${content}`
    prompt += `\n\nGenerate an appropriate response:`

    return prompt
  },

  /**
   * Генерирует ответ через Grok API
   */
  private async generateResponse(prompt: string): Promise<string> {
    const client = getGrokClient()

    if (!client) {
      // Fallback если API ключ не настроен
      console.warn('[AI] GROK_API_KEY not set, using fallback response')
      if (prompt.includes('заказ') || prompt.includes('торт')) {
        return 'Спасибо за ваш заказ! Мы обработаем его в ближайшее время. Уточните, пожалуйста, количество и желаемую дату доставки.'
      }
      return 'Здравствуйте! Чем могу помочь?'
    }

    try {
      const model = process.env.GROK_MODEL || 'grok-beta'

      const response = await client.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content: 'Ты помощник для сервиса заказа тортов "Птичье молоко". Отвечай дружелюбно и профессионально на русском языке.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      })

      return response.choices[0]?.message?.content || 'Извините, не удалось сгенерировать ответ.'
    } catch (error: any) {
      console.error('[AI] Grok API error:', error.message)
      // Fallback при ошибке
      if (prompt.includes('заказ') || prompt.includes('торт')) {
        return 'Спасибо за ваш заказ! Мы обработаем его в ближайшее время. Уточните, пожалуйста, количество и желаемую дату доставки.'
      }
      return 'Здравствуйте! Чем могу помочь?'
    }
  },

  /**
   * Извлекает намерение из сообщения
   */
  private extractIntent(content: string): string {
    const lowerContent = content.toLowerCase()

    if (lowerContent.includes('заказ') || lowerContent.includes('хочу')) {
      return 'CREATE_ORDER'
    }
    if (lowerContent.includes('статус') || lowerContent.includes('когда')) {
      return 'CHECK_STATUS'
    }
    if (lowerContent.includes('отмена') || lowerContent.includes('отменить')) {
      return 'CANCEL_ORDER'
    }

    return 'GENERAL_INQUIRY'
  },

  /**
   * Извлекает сущности из сообщения
   */
  private extractEntities(content: string): Record<string, any> {
    const entities: Record<string, any> = {}

    // Извлечение количества
    const quantityMatch = content.match(/(\d+)\s*(шт|штук|кусочков?)/i)
    if (quantityMatch) {
      entities.quantity = parseInt(quantityMatch[1])
    }

    // Извлечение даты
    const dateMatch = content.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/)
    if (dateMatch) {
      entities.date = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`
    }

    return entities
  },
}
