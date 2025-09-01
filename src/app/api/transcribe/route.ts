// src/app/api/transcribe/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio, generateProntuario } from '@/lib/openai'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File
    const patientId = formData.get('patientId') as string
    
    if (!audioFile) {
      return NextResponse.json({ error: 'Arquivo de áudio não fornecido' }, { status: 400 })
    }

    // 1. Transcrever áudio
    console.log('Transcrevendo áudio...')
    const transcription = await transcribeAudio(audioFile)
    
    if (!transcription.trim()) {
      return NextResponse.json({ error: 'Transcrição vazia' }, { status: 400 })
    }

    // 2. Gerar prontuário
    console.log('Gerando prontuário...')
    const { prontuario, cidSuggestions } = await generateProntuario(transcription)

    // 3. Salvar no banco (opcional - pode ser feito depois)
    if (patientId) {
      try {
        const { data: user } = await supabase.auth.getUser()
        
        if (user.user) {
          await supabase.from('consultations').insert({
            patient_id: patientId,
            transcription,
            prontuario,
            cid_suggestions: cidSuggestions,
            user_id: user.user.id
          })
        }
      } catch (dbError) {
        console.warn('Erro ao salvar no banco:', dbError)
        // Não retorna erro - a transcrição funcionou
      }
    }

    return NextResponse.json({
      transcription,
      prontuario,
      cidSuggestions,
      success: true
    })

  } catch (error) {
    console.error('Erro na API de transcrição:', error)
    
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      }, 
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ message: 'API de transcrição ativa' })
}