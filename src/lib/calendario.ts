/** Regras do calendário (seção 5.2/5.3/7.3/7.4): próximo treino, dias seguidos, semana do programa,
 *  sugestão de 3 séries e resumo semanal. Funções puras. */
import { diasEntre, inicioSemana, somarDias } from './datas'
import type { CodigoTreino } from '@/data/tipos'

export interface SessaoCal { id: string; codigo: CodigoTreino; data: string; created_at: string; dor_joelho: boolean; concluida: boolean }

export const ehForca = (c: CodigoTreino) => c === 'A' || c === 'B'
export const MAX_DIAS_SEGUIDOS = 2

const ordemCrescente = (a: SessaoCal, b: SessaoCal) => (a.data === b.data ? a.created_at.localeCompare(b.created_at) : a.data.localeCompare(b.data))

/** A → B → A → B… Sem histórico, começa no A. */
export function proximoTreino(sessoes: SessaoCal[]): 'A' | 'B' {
  const forca = sessoes.filter((s) => ehForca(s.codigo)).sort(ordemCrescente)
  const ultima = forca[forca.length - 1]
  return ultima?.codigo === 'A' ? 'B' : 'A'
}

export interface SituacaoHoje {
  forcaHoje: boolean
  /** Dias seguidos com treino de força terminando ontem. */
  seguidosAteOntem: number
  /** Treinar força hoje seria o 3º dia seguido (ou mais). */
  seriaTerceiroDia: boolean
}

export function situacaoHoje(sessoes: SessaoCal[], hoje: string): SituacaoHoje {
  const dias = new Set(sessoes.filter((s) => ehForca(s.codigo)).map((s) => s.data))
  let n = 0
  while (dias.has(somarDias(hoje, -(n + 1)))) n++
  const forcaHoje = dias.has(hoje)
  return { forcaHoje, seguidosAteOntem: n, seriaTerceiroDia: !forcaHoje && n >= MAX_DIAS_SEGUIDOS }
}

/** Semana do programa (1, 2, 3…), contando da data de início. */
export function semanaDoPrograma(dataInicio: string, hoje: string): number {
  if (!dataInicio) return 1
  return Math.max(1, Math.floor(diasEntre(dataInicio, hoje) / 7) + 1)
}

export const daSemana = (sessoes: SessaoCal[], segunda: string) => {
  const domingo = somarDias(segunda, 6)
  return sessoes.filter((s) => s.data >= segunda && s.data <= domingo)
}

/** Treinos de força na semana (seg–dom) da data. */
export const treinosNaSemana = (sessoes: SessaoCal[], data: string) => daSemana(sessoes, inicioSemana(data)).filter((s) => ehForca(s.codigo)).length

/** 5.3 / 7.3 — A partir da semana 4: sugere 3 séries se a semana passada não teve dor no joelho
 *  e todas as sessões de força dela foram concluídas. Quem confirma é o usuário. */
export function sugerirTresSeries(p: { sessoes: SessaoCal[]; hoje: string; dataInicio: string; seriesAtuais: number }): { sugerir: boolean; motivo: string } {
  if (p.seriesAtuais >= 3) return { sugerir: false, motivo: 'Você já está em 3 séries.' }
  const semana = semanaDoPrograma(p.dataInicio, p.hoje)
  if (semana < 4) return { sugerir: false, motivo: `Semanas 1–3: 2 séries por exercício (você está na semana ${semana}).` }
  const passada = daSemana(p.sessoes, somarDias(inicioSemana(p.hoje), -7))
  const forca = passada.filter((s) => ehForca(s.codigo))
  if (!forca.length) return { sugerir: false, motivo: 'A semana passada não teve treino de força.' }
  if (passada.some((s) => s.dor_joelho)) return { sugerir: false, motivo: 'A semana passada teve dor no joelho: continue com 2 séries.' }
  if (forca.some((s) => !s.concluida)) return { sugerir: false, motivo: 'Algum treino da semana passada ficou incompleto: continue com 2 séries.' }
  return { sugerir: true, motivo: `Semana ${semana}, sem dor no joelho e todos os treinos da semana passada concluídos.` }
}

/* ---------------------------------------------------------------- resumo semanal (7.4) */

export interface SerieHist { sessao_id: string; exercicio_id: number; carga_kg: number | null; reps: number | null }
export interface ExercicioResumo { id: number; nome: string; tipo: string }

export interface ResumoSemana {
  segunda: string
  feitos: number
  meta: number
  subiram: string[]
  parados: string[]
  comDor: number
  leves: number
}

/** Melhor marca de um exercício num conjunto de séries: [carga, reps na maior carga]. */
function melhor(series: SerieHist[]): [number, number] | null {
  const v = series.filter((s) => s.reps != null)
  if (!v.length) return null
  const carga = Math.max(...v.map((s) => s.carga_kg ?? 0))
  const reps = Math.max(...v.filter((s) => (s.carga_kg ?? 0) === carga).map((s) => s.reps!))
  return [carga, reps]
}

export function resumoSemana(p: {
  segunda: string
  sessoes: SessaoCal[]
  series: SerieHist[]
  exercicios: ExercicioResumo[]
  meta: number
}): ResumoSemana {
  const naSemana = daSemana(p.sessoes, p.segunda)
  const idsSemana = new Set(naSemana.map((s) => s.id))
  const idsAntes = new Set(p.sessoes.filter((s) => s.data < p.segunda).map((s) => s.id))
  const subiram: string[] = [], parados: string[] = []
  for (const e of p.exercicios) {
    if (e.tipo !== 'maquina' && e.tipo !== 'peso_corporal') continue
    const desta = melhor(p.series.filter((s) => s.exercicio_id === e.id && idsSemana.has(s.sessao_id)))
    const antes = melhor(p.series.filter((s) => s.exercicio_id === e.id && idsAntes.has(s.sessao_id)))
    if (!desta || !antes) continue // exercício novo ou não feito na semana
    const subiu = e.tipo === 'maquina' ? desta[0] > antes[0] : desta[1] > antes[1]
    const evoluiuReps = e.tipo === 'maquina' && desta[0] === antes[0] && desta[1] > antes[1]
    if (subiu) subiram.push(e.nome)
    else if (!evoluiuReps) parados.push(e.nome)
  }
  return {
    segunda: p.segunda,
    feitos: naSemana.filter((s) => ehForca(s.codigo)).length,
    meta: p.meta,
    subiram, parados,
    comDor: naSemana.filter((s) => s.dor_joelho).length,
    leves: naSemana.filter((s) => s.codigo === 'LEVE').length,
  }
}
