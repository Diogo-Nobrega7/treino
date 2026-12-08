/** Treino em andamento: fica guardado no aparelho a cada toque, então recarregar a página,
 *  fechar o navegador ou ficar sem internet no meio do treino não perde nada. */
import { useSyncExternalStore } from 'react'

export interface SerieRascunho { carga: number | null; reps: number | null; rir: number | null; feita: boolean }

export interface Rascunho {
  treinoId: number
  data: string
  iniciadoEm: string
  aquecimento: boolean[]
  alongamento: boolean[]
  /** exercicio_id -> séries */
  series: Record<number, SerieRascunho[]>
}

const CHAVE = 'treino:rascunho'
const ouvintes = new Set<() => void>()
let cache: Rascunho | null | undefined

export function lerRascunho(): Rascunho | null {
  if (cache === undefined) { try { cache = JSON.parse(localStorage.getItem(CHAVE) || 'null') } catch { cache = null } }
  return cache ?? null
}

export function gravarRascunho(r: Rascunho | null) {
  cache = r
  try { if (r) localStorage.setItem(CHAVE, JSON.stringify(r)); else localStorage.removeItem(CHAVE) } catch { /* sem armazenamento */ }
  ouvintes.forEach((f) => f())
}

export function useRascunho() {
  return useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, lerRascunho)
}
