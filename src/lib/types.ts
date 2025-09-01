export interface AudioRecorderProps {
  onTranscriptionComplete: (result: TranscriptionResult) => void
  patientId?: string
}

export interface TranscriptionResult {
  transcription: string
  prontuario: string
  cidSuggestions: string[]
  audioUrl?: string
}

export interface RecordingState {
  isRecording: boolean
  audioBlob: Blob | null
  audioUrl: string | null
  duration: number
}

export interface ProntuarioData {
  patientName?: string
  queixaPrincipal: string
  historiaAtual: string
  examesFisicos: string
  hipoteses: string[]
  conduta: string
  observacoes?: string
}

export interface ConsultationFormData {
  patientId: string
  patientName: string
  transcription: string
  prontuario: string
  cidSuggestions: string[]
}

export interface DashboardStats {
  totalConsultations: number
  totalPatients: number
  thisMonthConsultations: number
  averageConsultationTime: number
}