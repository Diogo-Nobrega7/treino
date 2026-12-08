/** Mapa do site. Para criar uma tela nova: adicione aqui e em App.tsx (PAGINAS). */
import { Dumbbell, Home, Info, LineChart, ListChecks, type LucideIcon } from 'lucide-react'

export interface Secao { id: string; nome: string; icone: LucideIcon; abas: { id: string; nome: string }[] }

export const SECOES: Secao[] = [
  { id: 'inicio', nome: 'Início', icone: Home, abas: [] },
  { id: 'treino', nome: 'Treino', icone: Dumbbell, abas: [{ id: 'hoje', nome: 'Treino do dia' }, { id: 'leve', nome: 'Sessão Leve' }] },
  { id: 'exercicios', nome: 'Exercícios', icone: ListChecks, abas: [] },
  { id: 'progresso', nome: 'Progresso', icone: LineChart, abas: [{ id: 'evolucao', nome: 'Evolução' }, { id: 'historico', nome: 'Histórico' }] },
  { id: 'sobre', nome: 'Sobre', icone: Info, abas: [{ id: 'porque', nome: 'Por que esse treino' }, { id: 'config', nome: 'Configurações' }] },
]

/** `aba` também carrega um parâmetro livre quando a seção não tem abas (ex.: #/exercicios/supino). */
export interface Rota { secao: string; aba: string }

export function lerRota(hash: string): Rota {
  const [secao = 'inicio', aba = ''] = hash.replace(/^#\/?/, '').split('/')
  const s = SECOES.find((x) => x.id === secao) ?? SECOES[0]
  if (!s.abas.length) return { secao: s.id, aba: decodeURIComponent(aba) }
  return { secao: s.id, aba: s.abas.find((a) => a.id === aba)?.id ?? s.abas[0].id }
}

export const link = (secao: string, aba?: string) => `#/${secao}${aba ? `/${aba}` : ''}`
