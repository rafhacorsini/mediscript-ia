'use client'

import { useState } from 'react'
// NOVO: Adicionado React para a tipagem do ícone
import React from 'react'; 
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
  Users,
  Calendar,
  Settings,
  Bell,
  Search,
  Plus,
  BarChart3,
  Shield,
  ClipboardCopy,
  PlusCircle,
  Menu,
  X
} from 'lucide-react'

// ALTERADO: Definição do StatCard com a tipagem explícita que você pediu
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
    <div className="min-w-0">
      <dt className="text-sm font-medium text-slate-500 truncate">{title}</dt>
      <dd className="mt-1 text-2xl font-semibold text-slate-800">{value}</dd>
    </div>
  </div>
);

export default function Home() {
  const [result, setResult] = useState<TranscriptionResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('transcribe')

  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const handleTranscriptionComplete = (transcriptionResult: TranscriptionResult) => {
    setResult(transcriptionResult)
    setIsLoading(false)
  }

  const downloadProntuario = () => {
    if (!result) return
    
    const content = `PRONTUÁRIO MÉDICO
========================

TRANSCRIÇÃO DA CONSULTA:
${result.transcription}

PRONTUÁRIO ESTRUTURADO:
${result.prontuario}

SUGESTÕES DE CID-10:
${result.cidSuggestions.join('\n')}

Data: ${new Date().toLocaleString('pt-BR')}
Gerado por: MediScript AI
`
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `prontuario-${new Date().toISOString().split('T')[0]}.txt`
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
      onClick={() => {
        setActiveTab(tabName)
        setIsSidebarOpen(false) // Fecha a sidebar ao clicar em um item no mobile
      }}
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
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex">
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        <aside className={`fixed inset-y-0 left-0 bg-white border-r border-slate-200 z-40 w-64 p-4 flex-col justify-between transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:flex ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3 px-2">
                <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2.5 rounded-lg shadow-md">
                  <Stethoscope className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">MediScript</h1>
                  <p className="text-xs text-slate-500">AI Medical Assistant</p>
                </div>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1 text-slate-500 hover:text-slate-800">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <nav className="space-y-2">
              <SidebarButton tabName="transcribe" icon={Activity} label="Nova Consulta" />
              <SidebarButton tabName="patients" icon={Users} label="Pacientes" />
              <SidebarButton tabName="history" icon={History} label="Histórico" />
              <SidebarButton tabName="analytics" icon={BarChart3} label="Relatórios" />
            </nav>
          </div>

          <div className="bg-gradient-to-tr from-cyan-50 to-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-slate-700 mb-2">Estatísticas do Dia</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Consultas</span>
                <span className="font-bold text-slate-800">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tempo poupado</span>
                <span className="font-bold text-cyan-600">2.5h</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-200">
            <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                <div className="flex items-center">
                  <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden mr-4 p-2 text-slate-600 hover:text-slate-900">
                    <Menu className="h-6 w-6" />
                  </button>
                  <div className="relative hidden md:block">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                    <input
                      type="text"
                      placeholder="Buscar pacientes, relatórios..."
                      className="pl-12 pr-4 py-2.5 bg-slate-100 border border-transparent rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent w-96"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 sm:space-x-6">
                  <button className="p-2 text-slate-400 hover:text-cyan-600 rounded-full hover:bg-slate-100 transition-colors">
                    <Bell className="h-6 w-6" />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-cyan-600 rounded-full hover:bg-slate-100 transition-colors">
                    <Settings className="h-6 w-6" />
                  </button>
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-inner">
                      <User className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className="text-sm font-semibold text-slate-900">Dr. João Silva</p>
                      <p className="text-xs text-slate-500">Clínica Médica - CRM 12345</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8 flex-1">
            {activeTab === 'transcribe' && (
              <>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
                  <div>
                    <h2 className="text-2xl lg:text-3xl font-bold text-slate-900">Nova Consulta</h2>
                    <p className="text-slate-500 mt-1">Grave a consulta e deixe a IA gerar o prontuário para você.</p>
                  </div>
                  <button className="flex items-center justify-center px-5 py-2.5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors shadow-sm hover:shadow-md font-semibold w-full sm:w-auto">
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Adicionar Paciente
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <StatCard icon={Clock} title="Tempo Médio / Consulta" value="2.5 min" color="blue" />
                  <StatCard icon={FileText} title="Prontuários Hoje" value="12" color="cyan" />
                  <StatCard icon={Shield} title="Precisão da IA" value="94.2%" color="violet" />
                  <StatCard icon={Users} title="Pacientes Ativos" value="247" color="amber" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white shadow-sm rounded-xl">
                    <div className="p-6 border-b border-slate-200">
                      <h3 className="text-lg font-semibold text-slate-900">Gravação e Transcrição</h3>
                      <p className="mt-1 text-sm text-slate-500">Selecione o paciente e inicie a gravação da consulta.</p>
                    </div>
                    <div className="p-6">
                      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome do Paciente</label>
                          <input
                            type="text"
                            placeholder="Ex: Maria da Silva"
                            className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Tipo de Consulta</label>
                          <select className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-400">
                            <option>Consulta de rotina</option>
                            <option>Consulta de retorno</option>
                            <option>Primeira consulta</option>
                            <option>Urgência</option>
                          </select>
                        </div>
                      </div>
                      
                      <AudioRecorder
                        onTranscriptionComplete={handleTranscriptionComplete}
                        patientId="temp"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white shadow-sm rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Ações Rápidas</h3>
                      <div className="space-y-3">
                        <button className="w-full flex items-center p-3 bg-slate-100 rounded-md hover:bg-cyan-50 hover:text-cyan-800 transition-colors">
                          <Calendar className="w-5 h-5 mr-3 text-slate-400" /> Agendar Retorno
                        </button>
                        <button className="w-full flex items-center p-3 bg-slate-100 rounded-md hover:bg-cyan-50 hover:text-cyan-800 transition-colors">
                          <FileText className="w-5 h-5 mr-3 text-slate-400" /> Ver Histórico do Paciente
                        </button>
                      </div>
                    </div>
                    
                    <div className="bg-white shadow-sm rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Atividade Recente</h3>
                      <ul className="space-y-4">
                        <li className="flex items-center text-sm">
                          <div className="w-2.5 h-2.5 bg-green-500 rounded-full mr-3 ring-4 ring-green-100"></div>
                          <span className="text-slate-600">Prontuário gerado - Maria Silva</span>
                        </li>
                        <li className="flex items-center text-sm">
                          <div className="w-2.5 h-2.5 bg-blue-500 rounded-full mr-3 ring-4 ring-blue-100"></div>
                          <span className="text-slate-600">Consulta transcrita - João Santos</span>
                        </li>
                        <li className="flex items-center text-sm">
                          <div className="w-2.5 h-2.5 bg-violet-500 rounded-full mr-3 ring-4 ring-violet-100"></div>
                          <span className="text-slate-600">CID sugerido - Ana Costa</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {result && (
                  <div className="mt-8 bg-white shadow-sm rounded-xl">
                    <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <h3 className="text-lg font-semibold text-slate-900">Resultados da Consulta</h3>
                      <button
                        onClick={downloadProntuario}
                        className="flex items-center justify-center px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors text-sm font-semibold w-full sm:w-auto"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Exportar Prontuário
                      </button>
                    </div>
                    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h4 className="font-semibold text-slate-800 mb-3">Transcrição da Consulta</h4>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                          <p className="text-sm text-slate-700 leading-relaxed">{result.transcription}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <h4 className="font-semibold text-slate-800 mb-3">Prontuário Estruturado (SOAP)</h4>
                          <div className="bg-slate-800 text-white border border-slate-700 rounded-lg p-4 max-h-96 overflow-y-auto">
                            <pre className="text-sm whitespace-pre-wrap font-mono">{result.prontuario}</pre>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-slate-800 mb-3">Códigos CID-10 Sugeridos</h4>
                          <div className="space-y-2">
                            {result.cidSuggestions.map((cid, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-cyan-50 border border-cyan-200 rounded-lg">
                                <span className="text-sm font-medium text-cyan-800 font-mono">{cid}</span>
                                <div className="flex items-center space-x-2">
                                  <button className="text-xs text-slate-500 hover:text-slate-700">
                                    <ClipboardCopy className="w-4 h-4" />
                                  </button>
                                  <button className="text-xs text-cyan-700 hover:text-cyan-900 font-semibold">Aplicar</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab !== 'transcribe' && (
              <div className="bg-white shadow-sm rounded-xl p-10">
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">Página em Construção</h3>
                  <p className="text-slate-600">Esta funcionalidade estará disponível em breve. Estamos trabalhando para aprimorar sua experiência!</p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}