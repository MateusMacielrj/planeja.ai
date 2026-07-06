interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text: string }[]
    }
  }[]
}

export interface InsightData {
  feasibility: {
    status: 'viable' | 'needs_adjustment' | 'unfeasible'
    content: string
  }
  diagnosis: {
    content: string
  }
  suggestions: {
    items: string[]
  }
  extraIncome: {
    items: string[]
  }
  investment: {
    items: string[]
  }
  motivation: {
    content: string
  }
}

const MODEL_NAME = 'gemini-3.5-flash'

const getGeminiApiKey = () => import.meta.env.VITE_GEMINI_API_KEY?.trim()

const buildGeminiApiUrl = () => {
  const apiKey = getGeminiApiKey()

  if (!apiKey) {
    throw new Error(
      'A chave da API do Gemini não foi configurada. Crie o arquivo .env.local com VITE_GEMINI_API_KEY=sua_chave.',
    )
  }

  return `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent`
}

const callGeminiAPI = async (prompt: string) => {
  const apiKey = getGeminiApiKey()

  if (!apiKey) {
    throw new Error(
      'A chave da API do Gemini não foi configurada. Crie o arquivo .env.local com VITE_GEMINI_API_KEY=sua_chave.',
    )
  }

  const response = await fetch(buildGeminiApiUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erro na requisição: ${response.status} - ${errorText}`)
  }

  return (await response.json()) as GeminiResponse
}

export const getInsight = async (prompt: string) => {
  const response = await callGeminiAPI(prompt)
  const json = response.candidates?.[0]?.content?.parts?.[0]?.text

  if (!json) {
    throw new Error('A resposta da API do Gemini veio em um formato inesperado.')
  }

  try {
    return JSON.parse(json) as InsightData
  } catch (error) {
    throw new Error(
      `Erro ao interpretar a resposta da API: ${error instanceof Error ? error.message : 'Resposta inválida'}`,
    )
  }
}
