'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Play, Loader2 } from 'lucide-react'
import { AudioRecorderProps, RecordingState } from '@/lib/types'

export function AudioRecorder({ onTranscriptionComplete, patientId }: AudioRecorderProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    audioBlob: null,
    audioUrl: null,
    duration: 0
  })
  const [isProcessing, setIsProcessing] = useState(false)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        } 
      })
      
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' })
        const audioUrl = URL.createObjectURL(audioBlob)
        
        setRecordingState(prev => ({
          ...prev,
          audioBlob,
          audioUrl,
          isRecording: false
        }))
        
        // Parar todas as tracks
        stream.getTracks().forEach(track => track.stop())
      }
      
      mediaRecorder.start(1000) // Collect data every second
      setRecordingState(prev => ({ ...prev, isRecording: true, duration: 0 }))
      
      // Timer
      timerRef.current = setInterval(() => {
        setRecordingState(prev => ({ ...prev, duration: prev.duration + 1 }))
      }, 1000)
      
    } catch (error) {
      console.error('Erro ao acessar microfone:', error)
      alert('Erro ao acessar microfone. Verifique as permissões.')
    }
  }
  
  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingState.isRecording) {
      mediaRecorderRef.current.stop()
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }
  
  const processAudio = async () => {
    if (!recordingState.audioBlob) return
    
    setIsProcessing(true)
    
    try {
      const formData = new FormData()
      formData.append('audio', recordingState.audioBlob, 'recording.wav')
      if (patientId) formData.append('patientId', patientId)
      
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) {
        throw new Error('Falha na transcrição')
      }
      
      const result = await response.json()
      onTranscriptionComplete(result)
      
      // Reset state
      setRecordingState({
        isRecording: false,
        audioBlob: null,
        audioUrl: null,
        duration: 0
      })
      
    } catch (error) {
      console.error('Erro no processamento:', error)
      alert('Erro ao processar áudio. Tente novamente.')
    } finally {
      setIsProcessing(false)
    }
  }
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Gravação da Consulta</h3>
      
      <div className="flex flex-col items-center space-y-4">
        {/* Timer */}
        {(recordingState.isRecording || recordingState.audioUrl) && (
          <div className="text-2xl font-mono text-blue-600">
            {formatTime(recordingState.duration)}
          </div>
        )}
        
        {/* Recording Button */}
        {!recordingState.audioUrl && (
          <button
            onClick={recordingState.isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`p-4 rounded-full text-white transition-all ${
              recordingState.isRecording 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-blue-500 hover:bg-blue-600'
            }`}
          >
            {recordingState.isRecording ? (
              <Square size={32} />
            ) : (
              <Mic size={32} />
            )}
          </button>
        )}
        
        {/* Audio Player */}
        {recordingState.audioUrl && !isProcessing && (
          <div className="flex flex-col items-center space-y-4">
            <audio controls src={recordingState.audioUrl} className="w-full max-w-md" />
            
            <div className="flex space-x-4">
              <button
                onClick={processAudio}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg"
              >
                Processar e Gerar Prontuário
              </button>
              
              <button
                onClick={() => setRecordingState({
                  isRecording: false,
                  audioBlob: null,
                  audioUrl: null,
                  duration: 0
                })}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
              >
                Gravar Novamente
              </button>
            </div>
          </div>
        )}
        
        {/* Processing */}
        {isProcessing && (
          <div className="flex items-center space-x-2">
            <Loader2 className="animate-spin" size={20} />
            <span>Transcrevendo e gerando prontuário...</span>
          </div>
        )}
        
        {/* Instructions */}
        {!recordingState.isRecording && !recordingState.audioUrl && (
          <p className="text-gray-600 text-center text-sm max-w-md">
            Clique no microfone para iniciar a gravação da consulta. 
            Fale de forma clara e próxima ao dispositivo.
          </p>
        )}
      </div>
    </div>
  )
}