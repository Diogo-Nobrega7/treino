/** Estado do app (catálogo + dados do usuário), carregado uma vez e compartilhado por todas as telas.
 *  As gravações passam por aqui, atualizam o banco e avisam quem está ouvindo. */
import { useSyncExternalStore } from 'react'
import { db, type NovaSerie } from './db'
import { CONFIG_PADRAO, type Configuracoes, type Exercicio, type Progressao, type Serie, type Sessao, type Treino, type TreinoExercicio } from './tipos'
import { calcularProgressoes, type Programa, type SessaoHist } from '@/lib/motor'
import { hoje } from '@/lib/datas'

export interface Estado {
  pronto: boolean
  erro: string | null
  exercicios: Exercicio[]
  treinos: Treino[]
  treinoEx: TreinoExercicio[]
  programa: Programa
  sessoes: Sessao[]
  series: Serie[]
  progressao: Progressao[]
  config: Configuracoes
}

const vazio: Estado = {
  pronto: false, erro: null, exercicios: [], treinos: [], treinoEx: [],
  programa: { exercicios: [], treinoEx: [], codigoDoTreino: {} },
  sessoes: [], series: [], progressao: [], config: CONFIG_PADRAO,
}

let estado = vazio
const ouvintes = new Set<() => void>()
const mudar = (parcial: Partial<Estado>) => { estado = { ...estado, ...parcial }; ouvintes.forEach((f) => f()) }

export function useEstado(): Estado {
  return useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, () => estado)
}
export const lerEstado = () => estado

export async function carregar() {
  try {
    const [cat, dados] = await Promise.all([db.catalogo(), db.carregar()])
    let config = dados.config
    if (!config) { // primeiro acesso: começa o programa hoje
      config = { ...CONFIG_PADRAO, data_inicio: hoje() }
      await db.salvarConfig(config)
    }
    mudar({
      pronto: true, erro: null, ...cat,
      programa: { exercicios: cat.exercicios, treinoEx: cat.treinoEx, codigoDoTreino: Object.fromEntries(cat.treinos.map((t) => [t.id, t.codigo])) },
      sessoes: dados.sessoes, series: dados.series, progressao: dados.progressao, config,
    })
  } catch (e) {
    mudar({ pronto: true, erro: (e as Error).message })
  }
}

export function limpar() { estado = vazio; ouvintes.forEach((f) => f()) }

export async function salvarConfig(c: Partial<Configuracoes>) {
  const config = { ...estado.config, ...c }
  await db.salvarConfig(config)
  mudar({ config })
}

export const codigo = (treinoId: number) => estado.programa.codigoDoTreino[treinoId]
export const paraHist = (s: Sessao): SessaoHist => ({ id: s.id, codigo: codigo(s.treino_id), data: s.data, created_at: s.created_at, dor_joelho: s.dor_joelho })

/** Salva a sessão, roda a progressão (seção 7) e guarda as novas recomendações.
 *  Devolve as recomendações geradas, para mostrar o resumo ao usuário. */
export async function finalizarSessao(p: { treinoId: number; data: string; dor_joelho: boolean; observacao: string; concluida: boolean; series: NovaSerie[] }): Promise<Progressao[]> {
  const antes = estado
  const { sessao, series } = await db.salvarSessao(
    { treino_id: p.treinoId, data: p.data, dor_joelho: p.dor_joelho, observacao: p.observacao.trim() || null, concluida: p.concluida },
    p.series,
  )
  const novas = calcularProgressoes({
    programa: antes.programa, sessao: paraHist(sessao), series,
    sessoesAntes: antes.sessoes.map(paraHist), seriesAntes: antes.series,
    progAtual: antes.progressao, cfg: antes.config,
  })
  await db.salvarProgressao(novas)
  mudar({
    sessoes: [...antes.sessoes, sessao],
    series: [...antes.series, ...series],
    progressao: [...antes.progressao.filter((x) => !novas.some((n) => n.exercicio_id === x.exercicio_id)), ...novas],
  })
  return novas
}

export async function apagarSessao(id: string) {
  await db.apagarSessao(id)
  mudar({ sessoes: estado.sessoes.filter((s) => s.id !== id), series: estado.series.filter((s) => s.sessao_id !== id) })
}
