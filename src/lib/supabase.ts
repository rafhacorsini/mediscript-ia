import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos do banco
export interface Patient {
  id: string
  name: string
  email?: string
  phone?: string
  birth_date?: string
  medical_record?: string
  created_at: string
  user_id: string
}

export interface Consultation {
  id: string
  patient_id: string
  audio_url?: string
  transcription: string
  prontuario: string
  cid_suggestions?: string[]
  created_at: string
  user_id: string
  patient?: Patient
}

export interface User {
  id: string
  email: string
  name: string
  medical_license?: string
  specialty?: string
  created_at: string
}