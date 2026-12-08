/** Único lugar que fala com o banco. Mesma interface para Supabase e modo local (localStorage),
 *  então as telas não precisam saber onde os dados ficam. */
import { supabase } from './supabase'
import { EXERCICIOS, TREINOS, TREINO_EXERCICIOS } from './programa'
import { CONFIG_PADRAO, type Configuracoes, type Exercicio, type Progressao, type Serie, type Sessao, type Treino, type TreinoExercicio } from './tipos'

export interface Catalogo { exercicios: Exercicio[]; treinos: Treino[]; treinoEx: TreinoExercicio[] }
export interface DadosUsuario { sessoes: Sessao[]; series: Serie[]; progressao: Progressao[]; config: Configuracoes | null }
export type NovaSessao = Omit<Sessao, 'id' | 'created_at'>
export type NovaSerie = Omit<Serie, 'id' | 'sessao_id'>

export interface Banco {
  catalogo(): Promise<Catalogo>
  carregar(): Promise<DadosUsuario>
  salvarConfig(c: Configuracoes): Promise<void>
  /** Grava a sessão e as séries; devolve as linhas com id. */
  salvarSessao(s: NovaSessao, series: NovaSerie[]): Promise<{ sessao: Sessao; series: Serie[] }>
  salvarProgressao(p: Progressao[]): Promise<void>
  apagarSessao(id: string): Promise<void>
}

const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36))
const num = (v: unknown) => (v == null || v === '' ? null : Number(v))

/* O Postgres devolve numeric como texto ("12.50"): aqui vira número. */
const normSerie = (s: Serie): Serie => ({ ...s, carga_kg: num(s.carga_kg), reps: num(s.reps), rir: num(s.rir) })
const normProg = (p: Progressao): Progressao => ({ ...p, carga_kg: num(p.carga_kg), meta_reps: num(p.meta_reps), series: num(p.series) })
const normConfig = (c: Configuracoes): Configuracoes => ({ ...CONFIG_PADRAO, ...c, incremento_placa_kg: Number(c.incremento_placa_kg), meta_treinos_semana: Number(c.meta_treinos_semana) })

/* ---------------------------------------------------------------- modo local */
const PREFIXO = 'treino:'
const ler = <T,>(k: string, padrao: T): T => { try { return JSON.parse(localStorage.getItem(PREFIXO + k) || 'null') ?? padrao } catch { return padrao } }
const gravar = (k: string, v: unknown) => localStorage.setItem(PREFIXO + k, JSON.stringify(v))

export const bancoLocal: Banco = {
  async catalogo() { return { exercicios: EXERCICIOS, treinos: TREINOS, treinoEx: TREINO_EXERCICIOS } },
  async carregar() {
    return { sessoes: ler('sessoes', []), series: ler('series', []), progressao: ler('progressao', []), config: ler('config', null) }
  },
  async salvarConfig(c) { gravar('config', c) },
  async salvarSessao(s, series) {
    const sessao: Sessao = { ...s, id: novoId(), created_at: new Date().toISOString() }
    const novas: Serie[] = series.map((x) => ({ ...x, id: novoId(), sessao_id: sessao.id }))
    gravar('sessoes', [...ler<Sessao[]>('sessoes', []), sessao])
    gravar('series', [...ler<Serie[]>('series', []), ...novas])
    return { sessao, series: novas }
  },
  async salvarProgressao(p) {
    const atuais = ler<Progressao[]>('progressao', []).filter((x) => !p.some((y) => y.exercicio_id === x.exercicio_id))
    gravar('progressao', [...atuais, ...p])
  },
  async apagarSessao(id) {
    gravar('sessoes', ler<Sessao[]>('sessoes', []).filter((s) => s.id !== id))
    gravar('series', ler<Serie[]>('series', []).filter((s) => s.sessao_id !== id))
  },
}

/* ---------------------------------------------------------------- Supabase */
function erro(e: { message: string } | null) {
  if (e) throw new Error(e.message)
}

/** O Supabase devolve no máximo 1000 linhas por vez: busca em páginas. */
async function tudo<T>(tabela: string, ordem: string): Promise<T[]> {
  const out: T[] = []
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase!.from(tabela).select('*').order(ordem).range(de, de + 999)
    erro(error)
    out.push(...((data ?? []) as T[]))
    if (!data || data.length < 1000) return out
  }
}

export const bancoSupabase: Banco = {
  async catalogo() {
    const [exercicios, treinos, treinoEx] = await Promise.all([
      tudo<Exercicio>('exercicios', 'id'), tudo<Treino>('treinos', 'id'), tudo<TreinoExercicio>('treino_exercicios', 'id'),
    ])
    // Banco ainda sem o seed: usa o programa embutido no site (e avisa na tela de Configurações).
    if (!exercicios.length || !treinoEx.length) return { exercicios: EXERCICIOS, treinos: TREINOS, treinoEx: TREINO_EXERCICIOS }
    return { exercicios, treinos, treinoEx }
  },
  async carregar() {
    const [sessoes, series, progressao, cfg] = await Promise.all([
      tudo<Sessao>('sessoes', 'created_at'), tudo<Serie>('series', 'id'), tudo<Progressao>('progressao', 'exercicio_id'),
      supabase!.from('configuracoes').select('*').maybeSingle(),
    ])
    erro(cfg.error)
    return { sessoes, series: series.map(normSerie), progressao: progressao.map(normProg), config: cfg.data ? normConfig(cfg.data as Configuracoes) : null }
  },
  async salvarConfig(c) {
    const { error } = await supabase!.from('configuracoes').upsert(c as never, { onConflict: 'user_id' })
    erro(error)
  },
  async salvarSessao(s, series) {
    const r = await supabase!.from('sessoes').insert(s as never).select('*').single()
    erro(r.error)
    const sessao = r.data as Sessao
    if (!series.length) return { sessao, series: [] }
    const r2 = await supabase!.from('series').insert(series.map((x) => ({ ...x, sessao_id: sessao.id })) as never).select('*')
    if (r2.error) {
      await supabase!.from('sessoes').delete().eq('id', sessao.id) // não deixa sessão pela metade
      erro(r2.error)
    }
    return { sessao, series: ((r2.data ?? []) as Serie[]).map(normSerie) }
  },
  async salvarProgressao(p) {
    if (!p.length) return
    const { error } = await supabase!.from('progressao').upsert(p as never, { onConflict: 'user_id,exercicio_id' })
    erro(error)
  },
  async apagarSessao(id) {
    const { error } = await supabase!.from('sessoes').delete().eq('id', id)
    erro(error)
  },
}

export const db: Banco = supabase ? bancoSupabase : bancoLocal
