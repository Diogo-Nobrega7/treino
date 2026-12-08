/** Algoritmo de progressão (seção 7 da especificação). Funções puras: recebem o que foi feito
 *  e devolvem a recomendação da próxima vez, sempre com o motivo em português simples. */

export const REPS_MIN = 12
export const REPS_MAX = 15
export const RIR_PARA_SUBIR = 2
/** Sessões seguidas abaixo de 12 reps para reduzir a carga. */
export const SESSOES_PARA_REDUZIR = 3

export interface SerieFeita { carga_kg: number | null; reps: number | null; rir: number | null }

export type TipoRec = 'inicio' | 'sobe' | 'mantem' | 'desce' | 'trava' | 'teto'

export interface Recomendacao {
  carga_kg: number | null
  meta_reps: number
  motivo: string
  dica: string | null
  tipo: TipoRec
}

const kg = (n: number) => `${String(Math.round(n * 100) / 100).replace('.', ',')} kg`
const validas = (s: SerieFeita[]) => s.filter((x) => x.reps != null && x.reps >= 0) as (SerieFeita & { reps: number })[]
const algumaAbaixo = (s: SerieFeita[]) => validas(s).some((x) => x.reps < REPS_MIN)

/** Carga usada na sessão: a menor registrada (se variou, a progressão parte da mais leve). */
export function cargaDaSessao(series: SerieFeita[]): number | null {
  const c = series.map((s) => s.carga_kg).filter((v): v is number => v != null && v > 0)
  return c.length ? Math.min(...c) : null
}

/** 7.1 — Exercícios da máquina: progressão dupla (12–15 reps). */
export function progredirMaquina(p: {
  series: SerieFeita[]
  /** Carga recomendada antes desta sessão (usada se nenhuma série tiver carga). */
  cargaAtual: number | null
  metaAtual: number | null
  incremento: number
  /** Sessões anteriores deste exercício, da mais recente para a mais antiga. */
  historico: SerieFeita[][]
}): Recomendacao | null {
  const feitas = validas(p.series)
  if (!feitas.length) return null
  const carga = cargaDaSessao(p.series) ?? p.cargaAtual ?? p.incremento
  const minimo = p.incremento // menor placa
  const reps = feitas.map((s) => s.reps)
  const menor = Math.min(...reps)
  const foiAFalha = feitas.some((s) => s.rir === 0)
  const dicaFalha = foiAFalha ? 'Deixe ~3 repetições sobrando: não precisa ir até não conseguir mais.' : null

  if (algumaAbaixo(feitas)) {
    let seguidas = 1
    // Conta só sessões com a mesma carga: depois de descer uma placa, a contagem recomeça.
    for (const h of p.historico) { if (validas(h).length && algumaAbaixo(h) && cargaDaSessao(h) === carga) seguidas++; else break }
    if (seguidas >= SESSOES_PARA_REDUZIR && carga > minimo) {
      const nova = Math.max(minimo, carga - p.incremento)
      return { carga_kg: nova, meta_reps: REPS_MIN, tipo: 'desce', dica: dicaFalha,
        motivo: `Ficou abaixo de ${REPS_MIN} reps em ${seguidas} sessões seguidas → desce 1 placa (${kg(carga)} → ${kg(nova)}).` }
    }
    return { carga_kg: carga, meta_reps: REPS_MIN, tipo: 'mantem', dica: dicaFalha,
      motivo: `Uma série ficou abaixo de ${REPS_MIN} reps (${menor}) → mantém ${kg(carga)} e tenta chegar a ${REPS_MIN}.` }
  }

  const todasNoTopo = feitas.every((s) => s.reps >= REPS_MAX)
  const rirOk = feitas.every((s) => s.rir == null || s.rir >= RIR_PARA_SUBIR)
  if (todasNoTopo && rirOk) {
    const nova = carga + p.incremento
    return { carga_kg: nova, meta_reps: REPS_MIN, tipo: 'sobe', dica: null,
      motivo: `Você fez ${REPS_MAX} reps em todas as séries com folga → sobe 1 placa (${kg(carga)} → ${kg(nova)}) e volta para ${REPS_MIN} reps.` }
  }
  if (foiAFalha) {
    return { carga_kg: carga, meta_reps: Math.max(REPS_MIN, Math.min(REPS_MAX, p.metaAtual ?? menor)), tipo: 'mantem', dica: dicaFalha,
      motivo: `Uma série foi até a falha (RIR 0) → mantém ${kg(carga)}.` }
  }
  if (todasNoTopo) {
    return { carga_kg: carga, meta_reps: REPS_MAX, tipo: 'mantem', dica: 'Para subir de placa, as séries de 15 precisam sobrar pelo menos 2 repetições.',
      motivo: `Fez ${REPS_MAX} reps, mas no limite (RIR menor que ${RIR_PARA_SUBIR}) → mantém ${kg(carga)} e repete ${REPS_MAX}.` }
  }
  const meta = Math.min(REPS_MAX, menor + 1)
  return { carga_kg: carga, meta_reps: meta, tipo: 'mantem', dica: null,
    motivo: `Todas as séries entre ${REPS_MIN} e ${REPS_MAX} reps → mantém ${kg(carga)} e busca +1 rep por série (meta ${meta}).` }
}

/** 7.2 — Peso corporal: nunca adiciona carga; sobe reps/tempo até o teto. */
export function progredirPesoCorporal(p: {
  series: SerieFeita[]
  seriesEsperadas: number
  metaAtual: number
  inicial: number
  teto: number
  passo: number
  unidade: 'reps' | 'segundos'
  porLado: boolean
  /** Exercício de perna (grupo inferior): sujeito à trava de dor no joelho. */
  perna: boolean
  dorHoje: boolean
  dorSessaoAnterior: boolean
}): Recomendacao | null {
  const feitas = validas(p.series)
  if (!feitas.length) return null
  const u = (n: number) => (p.unidade === 'segundos' ? `${n} s` : `${n} reps${p.porLado ? ' por lado' : ''}`)

  if (p.perna && p.dorHoje && p.dorSessaoAnterior) {
    const volta = Math.max(p.inicial, p.metaAtual - p.passo)
    return { carga_kg: null, meta_reps: volta, tipo: 'desce',
      dica: 'Dor no joelho em 2 treinos seguidos: procure avaliação de um médico ou fisioterapeuta antes de evoluir as pernas.',
      motivo: `Dor no joelho em 2 sessões seguidas → volta para a meta anterior (${u(volta)}).` }
  }
  if (p.perna && p.dorHoje) {
    return { carga_kg: null, meta_reps: p.metaAtual, tipo: 'trava', dica: null,
      motivo: `Você marcou dor no joelho hoje → as pernas não progridem; repete ${u(p.metaAtual)}.` }
  }
  const completou = feitas.length >= p.seriesEsperadas && feitas.every((s) => s.reps >= p.metaAtual)
  if (!completou) {
    return { carga_kg: null, meta_reps: p.metaAtual, tipo: 'mantem', dica: null,
      motivo: `Ainda não completou ${u(p.metaAtual)} em todas as séries → repete a mesma meta.` }
  }
  if (p.metaAtual >= p.teto) {
    return { carga_kg: null, meta_reps: p.teto, tipo: 'teto', dica: null,
      motivo: `Chegou no teto deste exercício (${u(p.teto)}) → mantém.` }
  }
  const nova = Math.min(p.teto, p.metaAtual + p.passo)
  return { carga_kg: null, meta_reps: nova, tipo: 'sobe', dica: null,
    motivo: `Completou todas as séries → sobe para ${u(nova)}${nova === p.teto ? ' (o teto)' : ''}.` }
}
