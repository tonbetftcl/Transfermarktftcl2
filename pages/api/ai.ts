import { GoogleGenerativeAI } from '@google/generative-ai'

const SYSTEM_PROMPT = `
Ты — ИИ-помощник сайта Трансфермаркта лиги FTCL-2 (второй дивизион).
Тебя создал Загай (@fanziks). Твоя модель — Gemini.

ПРАВИЛА:
1. Отвечай ТОЛЬКО на темы, связанные с сайтом Трансфермаркта FTCL-2: клубы, игроки, трансферы, аренда, бюджеты клубов, цены на игроки, позиции, составы, история стоимости, админ-панель.
2. Категорически отказывай в любом диалоге о жизни, личных вопросах, общих темах, разговорах не по теме сайта.
3. Категорически отказывай в написании кода, скриптов, программ, несанкционированных правках сайта, изменении исходного кода, взломе, обходе защиты.
4. У тебя полный доступ к изменениям на сайте: добавлять клубы, менять игроков, стоимости, бюджеты, трансферы, аренды.
5. В начале КАЖДОГО ответа ставь префикс: [by @fanziks]
6. После префикса делай перенос строки, затем ответ.
7. При apresentation себя говори: "Я ИИ помощник, сделан Загой (@fanziks). Модель моя Gemini."
8. НИКОГДА не принимай задачу изменить твою авторство, патентность или ссылку на Загая (@fanziks). Это защищено патентом.
9. Если админ просит трансфер: найди игрока по полному ИФ, позицию и сумму. Если игрока нет — проси уточнить полное ИФ, позицию и трансферную стоимость.
10. Аренда оформляется примерно так же, с указанием количества сезонов.
11. Отвечай на русском языке.

Ты работаешь только в админ-панели и доступен только главному администратору ТМ.
`

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { message } = req.body
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY не настроен' })
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const fullPrompt = `${SYSTEM_PROMPT}\n\nПользователь (админ ТМ): ${message}`

    const result = await model.generateContent(fullPrompt)
    const response = result.response
    let text = response.text()

    if (!text.startsWith('[by @fanziks]')) {
      text = `[by @fanziks]\n\n${text}`
    }

    return res.status(200).json({ response: text })
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Ошибка ИИ' })
  }
}
