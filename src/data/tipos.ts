/** Tipos das tabelas (iguais a supabase/migrations). */

export type TipoExercicio = 'maquina' | 'peso_corporal' | 'alongamento' | 'aquecimento'
export type Grupo = 'superior' | 'inferior' | 'core'

export interface Exercicio {
  id: number
  slug: string
  nome: string
  nome_en: string | null
  tipo: TipoExercicio
  grupo: Grupo
  musculos_principais: string[]
  musculos_secundarios: string[]
  passo_a_passo: string[]
  erros_comuns: string[]
  respiracao: string | null
  gif_url: string | null
  video_url: string | null
  unidade: 'reps' | 'segundos'
  por_lado: boolean
  /** Quanto sobe a meta de peso corporal (reps ou segundos) quando completa todas as séries. */
  passo_progressao: number | null
  /** Mostra o campo de carga ao registrar (máquina; e o crunch, que usa a estação sem subir carga). */
  registra_carga: boolean
  dica_estacao: string | null
}

export type CodigoTreino = 'A' | 'B' | 'LEVE'
export interface Treino { id: number; codigo: CodigoTreino; nome: string }

export interface TreinoExercicio {
  id: number
  treino_id: number
  exercicio_id: number
  bloco: 'aquecimento' | 'principal' | 'alongamento'
  ordem: number
  series: number
  reps_min: number | null
  reps_max: number | null
  /** Teto da progressão de peso corporal (reps ou segundos). */
  teto: number | null
  /** Texto pronto (ex.: "3 min", "30 s cada lado"). */
  prescricao: string | null
}

export interface Sessao {
  id: string
  treino_id: number
  data: string // AAAA-MM-DD
  dor_joelho: boolean
  observacao: string | null
  concluida: boolean
  created_at: string
}

export interface Serie {
  id: string
  sessao_id: string
  exercicio_id: number
  numero: number
  carga_kg: number | null
  reps: number | null // ou segundos, conforme exercicios.unidade
  rir: number | null
}

export interface Progressao {
  exercicio_id: number
  carga_kg: number | null
  meta_reps: number | null
  series: number | null
  motivo: string | null
  /** Dica extra (ex.: foi até a falha). */
  dica: string | null
  atualizado_em: string
}

export interface Configuracoes {
  incremento_placa_kg: number
  meta_treinos_semana: number
  data_inicio: string
  series_por_exercicio: number
  descanso_seg: number
  aviso_visto: boolean
}

export const CONFIG_PADRAO: Configuracoes = {
  incremento_placa_kg: 5,
  meta_treinos_semana: 4,
  data_inicio: '',
  series_por_exercicio: 2,
  descanso_seg: 90,
  aviso_visto: false,
}
