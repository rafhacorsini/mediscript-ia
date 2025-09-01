'use client'

import { useState } from 'react'
import { AudioRecorder } from '@/components/AudioRecorder'
import { TranscriptionResult } from '@/lib/types'
import { 
  Stethoscope, 
  FileText, 
  Clock, 
  User, 
  Download, 
  History,
  Activity,
  Calendar,
  Search,
  Bell,
  Settings,
  LogOut,
  Mic,
  MicOff,
  Play,
  StopCircle
} from 'lucide-react'

export default function Home() {
  const [transcription, setTranscription] = useState<TranscriptionResult | null>(null)
  const [activeTab, setActiveTab] = useState('nova-consulta')
  const [patientName, setPatientName] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Componente para os cards de estatísticas para evitar repetição
  const StatCard = ({ icon: Icon, title, value, color }: { 
    icon: React.ElementType; 
    title: string; 
    value: string; 
    color: string;
  }) => (
    <div className="bg-white p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 flex items-center space-x-4">
      <div className={`p-3 rounded-full bg-${color}-100`}>
        <Icon className={`h-7 w-7 text-${color}-600`} />
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">{title}</h3>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );

  const handleTranscriptionComplete = (result: TranscriptionResult) => {
    setTranscription(result)
  }

  const exportToProntuario = () => {
    if (!transcription) return

    const prontuarioContent = `
PRONTUÁRIO MÉDICO
================

Paciente: ${patientName || 'Não informado'}
Data: ${new Date().toLocaleDateString('pt-BR')}
Hora: ${new Date().toLocaleTimeString('pt-BR')}

TRANSCRIÇÃO DA CONSULTA:
${transcription.transcription}

PRONTUÁRIO GERADO:
${transcription.prontuario}
`

    const blob = new Blob([prontuarioContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `prontuario-${patientName || 'paciente'}-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const SidebarButton = ({ tabName, icon: Icon, label }: { 
    tabName: string; 
    icon: React.ElementType; 
    label: string;
  }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`group flex items-center w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
        activeTab === tabName
          ? 'bg-cyan-50 text-cyan-700 shadow-sm'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      <Icon className={`mr-4 h-5 w-5 transition-all duration-200 ${
        activeTab === tabName ? 'text-cyan-600' : 'text-slate-400 group-hover:text-slate-600'
      }`} />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-600 p-2 rounded-lg">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MediScript</h1>
                <p className="text-xs text-gray-500">IA para Transcrição Médica</p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex-1 max-w-lg mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-emerald-200 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Buscar paciente..."
                  className="w-full pl-10 pr-4 py-2 bg-emerald-600 border border-emerald-500 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-white placeholder-emerald-200"
                />
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="h-5 w-5" />
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700">Dr. Médico</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm h-[calc(100vh-64px)] border-r border-gray-200">
          <div className="p-6">
            <div className="space-y-2">
              <SidebarButton tabName="nova-consulta" icon={Stethoscope} label="Nova Consulta" />
              <SidebarButton tabName="pacientes" icon={User} label="Pacientes" />
              <SidebarButton tabName="historico" icon={History} label="Histórico" />
              <SidebarButton tabName="relatorios" icon={FileText} label="Relatórios" />
            </div>
          </div>

          {/* Estatísticas da Sidebar */}
          <div className="px-6 py-4 border-t border-gray-200 mt-8">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Hoje</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Consultas</span>
                <span className="text-lg font-bold text-emerald-600">8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tempo médio</span>
                <span className="text-lg font-bold text-blue-600">12min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Prontuários</span>
                <span className="text-lg font-bold text-purple-600">8</span>
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="absolute bottom-6 left-6 right-6">
            <button className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="mr-4 h-5 w-5" />
              Sair
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard icon={User} title="Pacientes Hoje" value="12" color="blue" />
            <StatCard icon={FileText} title="Prontuários" value="8" color="emerald" />
            <StatCard icon={Clock} title="Tempo Economizado" value="2.4h" color="purple" />
            <StatCard icon={Activity} title="Precisão IA" value="98%" color="orange" />
          </div>

          {/* Tab Content */}
          {activeTab === 'nova-consulta' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Recording */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    <Mic className="h-6 w-6 text-emerald-600 mr-3" />
                    Gravação de Consulta
                  </h2>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Nome do paciente"
                        className="px-3 py-2 bg-emerald-600 border border-emerald-500 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-white placeholder-emerald-200"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                      />
                      <select className="px-3 py-2 bg-emerald-600 border border-emerald-500 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-white">
                        <option value="consulta">Tipo de Consulta</option>
                        <option value="primeira-consulta">Primeira Consulta</option>
                        <option value="retorno">Retorno</option>
                        <option value="emergencia">Emergência</option>
                      </select>
                    </div>
                    
                    <AudioRecorder onTranscriptionComplete={handleTranscriptionComplete} />
                  </div>
                </div>
              </div>

              {/* Right Column - Results */}
              <div className="space-y-6">
                {transcription ? (
                  <>
                    <div className="bg-white rounded-xl shadow-sm p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <FileText className="h-5 w-5 text-blue-600 mr-2" />
                          Transcrição
                        </h3>
                        <button
                          onClick={exportToProntuario}
                          className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                        >
                          <Download className="h-4 w-4" />
                          <span>Exportar</span>
                        </button>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                        <p className="text-gray-700 text-sm leading-relaxed">{transcription.transcription}</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <FileText className="h-5 w-5 text-emerald-600 mr-2" />
                        Prontuário Gerado
                      </h3>
                      <div className="bg-emerald-50 rounded-lg p-4 max-h-80 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed">{transcription.prontuario}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma consulta gravada</h3>
                    <p className="text-gray-500 text-sm">Inicie uma gravação para gerar o prontuário automaticamente.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'pacientes' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Lista de Pacientes</h2>
              <p className="text-gray-500">Funcionalidade em desenvolvimento...</p>
            </div>
          )}

          {activeTab === 'historico' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Histórico de Consultas</h2>
              <p className="text-gray-500">Funcionalidade em desenvolvimento...</p>
            </div>
          )}

          {activeTab === 'relatorios' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Relatórios</h2>
              <p className="text-gray-500">Funcionalidade em desenvolvimento...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}