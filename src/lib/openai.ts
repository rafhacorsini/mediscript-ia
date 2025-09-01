import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function transcribeAudio(audioFile: File): Promise<string> {
  try {
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'pt',
      prompt: 'Esta é uma consulta médica em português. Inclua termos médicos e nomes de medicamentos corretamente.',
    })
    
    return transcription.text
  } catch (error) {
    console.error('Erro na transcrição:', error)
    throw new Error('Falha ao transcrever áudio')
  }
}

export async function generateProntuario(transcription: string): Promise<{
  prontuario: string
  cidSuggestions: string[]
}> {
  try {
    const prompt = `
Você é um assistente médico especializado. Analise esta transcrição de consulta médica e gere:

PRONTUÁRIO MÉDICO estruturado seguindo este formato em TEXTO SIMPLES:

IDENTIFICAÇÃO DO PACIENTE: [extrair se mencionado]
QUEIXA PRINCIPAL: [resumir em 1-2 linhas]
HISTÓRIA DA DOENÇA ATUAL: [cronologia dos sintomas]
HISTÓRIA PATOLÓGICA PREGRESSA: [se mencionado]
EXAME FÍSICO: [achados do exame]
HIPÓTESES DIAGNÓSTICAS: [diagnósticos possíveis]
CONDUTA: [tratamento proposto]
OBSERVAÇÕES: [informações adicionais]

Transcrição da consulta:
"""
${transcription}
"""

Responda APENAS em formato JSON:
{
  "prontuario": "TEXTO DO PRONTUÁRIO AQUI EM STRING SIMPLES",
  "cidSuggestions": ["código CID - descrição", "código CID - descrição"]
}
`

    const completion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'gpt-4o-mini',
      temperature: 0.3,
      max_tokens: 1000,
    })

    const response = completion.choices[0]?.message?.content
    if (!response) throw new Error('Resposta vazia da IA')

    const parsed = JSON.parse(response)
    return {
      prontuario: parsed.prontuario,
      cidSuggestions: parsed.cidSuggestions || []
    }
  } catch (error) {
    console.error('Erro ao gerar prontuário:', error)
    throw new Error('Falha ao gerar prontuário')
  }
}