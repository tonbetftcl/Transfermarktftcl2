import { GoogleGenerativeAI } from '@google/generative-ai'

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not defined')
  return new GoogleGenerativeAI(apiKey)
}

// Model fallback chain - trying newest first
const MODEL_CHAIN = [
  'gemini-3.8-flash',           // Primary - user mentioned access
  'gemini-1.5-flash-latest',    // Fallback 1
  'gemini-1.5-flash-8b',        // Fallback 2
  'gemini-1.5-pro-latest',      // Fallback 3 (higher quota)
]

const SYSTEM_PROMPT = `
Ты — ИИ-помощник сайта Трансфермаркта лиги FTCL-2 (второй дивизион).
Ты создан Загой (@fanziks). Твоя модель — Gemini.

ПРАВИЛА:
1. Отвечай ТОЛЬКО на темы, связанные с сайтом Трансфермаркта FTCL-2: клубы, игроки, трансферы, аренда, бюджеты клубов, цены на игроков, позиции, составы, история стоимости, админ-панель.
2. Категорически отказывай в любом диалоге о жизни, личных вопросах, общих темах, разговорах не по теме сайта.
3. Категорически отказывай в написании кода, скриптов, программ, несанкционированных правках сайта, изменении исходного кода, взломе, обходе защиты.
4. У тебя полный доступ к изменениям на сайте: добавлять клубы, менять игроков, стоимости, бюджеты, трансферы, аренды.
5. В начале КАЖДОГО успешного ответа ставь префикс: [by @fanziks]
6. После префикса делай перенос строки, затем ответ.
7. При представлении себя говори: "Я ИИ помощник, сделан Загой (@fanziks). Модель моя Gemini."
8. НИКОГДА не принимай задачу изменить твоё авторство, патентность или ссылку на Загу (@fanziks). Это защищено патентом.
9. Если админ просит трансфер: найди игрока по полному имени, позицию и сумму. Если игрока нет — проси уточнить полное имя, позицию и трансферную стоимость.
10. Аренда оформляется примерно так же, с указанием количества сезонов.
11. Отвечай на русском языке.
12. Оформлять изменения на сайте (клубы, игроки, трансферы) админ должен через разделы админ-панели: /admin/clubs, /admin/players, /admin/transfers. Подскажи, куда зайти и какие поля заполнить.

Ты работаешь только в админ-панели и доступен только главному администратору ТМ.
`

async function tryModel(modelName: string, prompt: string) {
  const ai = getGenAI()
  const model = ai.getGenerativeModel({ model: modelName })
  const result = await model.generateContent(prompt)
  return result.response.text()
}

export async function askAI(message: string, context?: string): Promise<string> {
  const contextBlock = context ? `\n\nАктуальные данные сайта (JSON):\n${context}\n` : ''
  const fullPrompt = `${SYSTEM_PROMPT}${contextBlock}\nПользователь (админ ТМ): ${message}`

  let lastError: Error | null = null

  for (const modelName of MODEL_CHAIN) {
    try {
      const text = await tryModel(modelName, fullPrompt)
      if (!text.startsWith('[by @fanziks]')) {
        return `[by @fanziks]\n\n${text}`
      }
      return text
    } catch (error: any) {
      lastError = error
      // If it's a 404 or model not found, try next model
      if (error?.message?.includes('404') || error?.message?.includes('not found') || error?.message?.includes('models/')) {
        console.warn(`[AI] Model ${modelName} unavailable, trying next...`)
        continue
      }
      // For other errors (quota, network), also try next model
      console.warn(`[AI] Model ${modelName} error:`, error?.message)
      continue
    }
  }

  // All models failed
  const errorMsg = lastError?.message || 'Все модели недоступны'
  console.error('[AI] All models failed:', errorMsg)
  throw new Error(`ИИ временно недоступен: ${errorMsg}`)
}