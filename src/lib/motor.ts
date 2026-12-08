/** Liga o programa, o histórico e o algoritmo de progressão:
 *  - recomendacaoAtual: o que fazer hoje em cada exercício (carga + reps + motivo)
 *  - calcularProgressoes: roda a seção 7 ao salvar uma sessão e devolve o novo estado de cada exercício. */
import type { Configuracoes, Exercicio, Progressao, Serie, TreinoExercicio } from '@/data/tipos'
import { REPS_MIN, progredirMaquina, progredirPesoCorporal, type SerieFeita } from './progressao'

export interface Programa {
  exercicios: Exercicio[]
  treinoEx: TreinoExercicio[]
  /** id do treino -> código */
  codigoDoTreino: Record<number, 'A' | 'B' | 'LEVE'>
}

/** Prescrição do exercício no treino de força (A ou B). */
export function prescricaoBase(p: Programa, exercicioId: number): TreinoExercicio | undefined {
  return p.treinoEx.find((te) => te.exercicio_id === exercicioId && te.bloco === 'principal' && p.codigoDoTreino[te.treino_id] !== 'LEVE')
}

export interface Recomendado { carga_kg: number | null; meta: number; series: number; motivo: string; dica: string | null }

export function recomendacaoAtual(ex: Exercicio, base: TreinoExercicio | undefined, prog: Progressao | undefined, cfg: Configuracoes): Recomendado {
  const series = cfg.series_por_exercicio
  if (ex.tipo === 'maquina') {
    if (prog?.carga_kg != null) return { carga_kg: prog.carga_kg, meta: prog.meta_reps ?? REPS_MIN, series, motivo: prog.motivo ?? '', dica: prog.dica }
    return { carga_kg: cfg.incremento_placa_kg, meta: REPS_MIN, series, dica: null,
      motivo: 'Primeira vez: comece com a menor placa e aprenda o movimento.' }
  }
  const inicial = base?.reps_min ?? 10
  if (prog?.meta_reps != null) return { carga_kg: null, meta: prog.meta_reps, series, motivo: prog.motivo ?? '', dica: prog.dica }
  return { carga_kg: null, meta: inicial, series, dica: null, motivo: 'Primeira vez: meta inicial do programa.' }
}

export interface SessaoHist { id: string; codigo: 'A' | 'B' | 'LEVE'; data: string; created_at: string; dor_joelho: boolean }

const feitaDe = (s: Serie): SerieFeita => ({ carga_kg: s.carga_kg, reps: s.reps, rir: s.rir })

export function calcularProgressoes(p: {
  programa: Programa
  /** A sessão que acabou de ser feita (já com id). */
  sessao: SessaoHist
  series: Serie[]
  /** Sessões ANTERIORES (sem a atual). */
  sessoesAntes: SessaoHist[]
  seriesAntes: Serie[]
  progAtual: Progressao[]
  cfg: Configuracoes
  agora?: string
}): Progressao[] {
  if (p.sessao.codigo === 'LEVE') return [] // Sessão Leve é recuperação: não mexe na progressão
  const agora = p.agora ?? new Date().toISOString()
  const forcaAntes = p.sessoesAntes
    .filter((s) => s.codigo !== 'LEVE')
    .sort((a, b) => (a.data === b.data ? b.created_at.localeCompare(a.created_at) : b.data.localeCompare(a.data)))
  const dorSessaoAnterior = forcaAntes[0]?.dor_joelho ?? false
  const exIds = [...new Set(p.series.map((s) => s.exercicio_id))]
  const out: Progressao[] = []

  for (const id of exIds) {
    const ex = p.programa.exercicios.find((e) => e.id === id)
    if (!ex || (ex.tipo !== 'maquina' && ex.tipo !== 'peso_corporal')) continue
    const base = prescricaoBase(p.programa, id)
    const atual = p.progAtual.find((x) => x.exercicio_id === id)
    const rec0 = recomendacaoAtual(ex, base, atual, p.cfg)
    const daSessao = p.series.filter((s) => s.exercicio_id === id).sort((a, b) => a.numero - b.numero).map(feitaDe)

    if (ex.tipo === 'maquina') {
      const historico = forcaAntes
        .map((s) => p.seriesAntes.filter((x) => x.sessao_id === s.id && x.exercicio_id === id).map(feitaDe))
        .filter((h) => h.length)
      const r = progredirMaquina({ series: daSessao, cargaAtual: rec0.carga_kg, metaAtual: rec0.meta, incremento: p.cfg.incremento_placa_kg, historico })
      if (r) out.push({ exercicio_id: id, carga_kg: r.carga_kg, meta_reps: r.meta_reps, series: p.cfg.series_por_exercicio, motivo: r.motivo, dica: r.dica, atualizado_em: agora })
    } else {
      const r = progredirPesoCorporal({
        series: daSessao, seriesEsperadas: p.cfg.series_por_exercicio, metaAtual: rec0.meta,
        inicial: base?.reps_min ?? rec0.meta, teto: base?.teto ?? rec0.meta, passo: ex.passo_progressao ?? 2,
        unidade: ex.unidade, porLado: ex.por_lado, perna: ex.grupo === 'inferior',
        dorHoje: p.sessao.dor_joelho, dorSessaoAnterior,
      })
      if (r) out.push({ exercicio_id: id, carga_kg: null, meta_reps: r.meta_reps, series: p.cfg.series_por_exercicio, motivo: r.motivo, dica: r.dica, atualizado_em: agora })
    }
  }
  return out
}

/** Todos os exercícios de perna de peso corporal chegaram no teto? (mensagem de “próxima etapa”). */
export function pernasNoTeto(programa: Programa, prog: Progressao[]): boolean {
  const pernas = programa.exercicios.filter((e) => e.tipo === 'peso_corporal' && e.grupo === 'inferior')
  if (!pernas.length) return false
  return pernas.every((e) => {
    const base = prescricaoBase(programa, e.id)
    const meta = prog.find((x) => x.exercicio_id === e.id)?.meta_reps
    return base?.teto != null && meta != null && meta >= base.teto
  })
}
