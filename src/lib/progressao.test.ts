import { describe, expect, it } from 'vitest'
import { progredirMaquina, progredirPesoCorporal, type SerieFeita } from './progressao'
import { proximoTreino, resumoSemana, semanaDoPrograma, situacaoHoje, sugerirTresSeries, type SessaoCal } from './calendario'
import { calcularProgressoes, pernasNoTeto, recomendacaoAtual, prescricaoBase, type Programa } from './motor'
import { inicioSemana, somarDias } from './datas'
import { EXERCICIOS, TREINOS, TREINO_EXERCICIOS } from '@/data/programa'
import { CONFIG_PADRAO, type Serie } from '@/data/tipos'

const s = (carga: number | null, reps: number | null, rir: number | null = 3): SerieFeita => ({ carga_kg: carga, reps, rir })
const maq = (series: SerieFeita[], historico: SerieFeita[][] = [], cargaAtual = 10) =>
  progredirMaquina({ series, cargaAtual, metaAtual: 12, incremento: 5, historico })!

describe('7.1 máquina — progressão dupla', () => {
  it('15 reps em todas com RIR ≥ 2 → sobe 1 placa e volta a meta para 12', () => {
    const r = maq([s(10, 15, 2), s(10, 15, 3)])
    expect(r.tipo).toBe('sobe')
    expect(r.carga_kg).toBe(15)
    expect(r.meta_reps).toBe(12)
    expect(r.motivo).toMatch(/sobe 1 placa/)
  })
  it('dentro de 12–15 mas nem todas em 15 → mantém e meta = +1 rep', () => {
    const r = maq([s(10, 13), s(10, 12)])
    expect(r).toMatchObject({ tipo: 'mantem', carga_kg: 10, meta_reps: 13 })
  })
  it('15 reps mas no limite (RIR 1) → mantém e repete 15', () => {
    const r = maq([s(10, 15, 1), s(10, 15, 2)])
    expect(r).toMatchObject({ tipo: 'mantem', carga_kg: 10, meta_reps: 15 })
  })
  it('alguma série abaixo de 12 → mantém a carga', () => {
    const r = maq([s(10, 14), s(10, 11)])
    expect(r).toMatchObject({ tipo: 'mantem', carga_kg: 10, meta_reps: 12 })
  })
  it('abaixo de 12 em 3 sessões seguidas com a mesma carga → desce 1 placa', () => {
    const r = maq([s(15, 10)], [[s(15, 11)], [s(15, 9)]])
    expect(r).toMatchObject({ tipo: 'desce', carga_kg: 10 })
  })
  it('a contagem recomeça depois de mudar a carga', () => {
    const r = maq([s(10, 10)], [[s(10, 11)], [s(15, 9)], [s(15, 9)]])
    expect(r.tipo).toBe('mantem')
  })
  it('nunca desce abaixo da menor placa', () => {
    const r = maq([s(5, 8)], [[s(5, 8)], [s(5, 8)]])
    expect(r.carga_kg).toBe(5)
  })
  it('RIR 0 (falha) → mantém e mostra a dica', () => {
    const r = maq([s(10, 14, 0), s(10, 13, 1)])
    expect(r.tipo).toBe('mantem')
    expect(r.carga_kg).toBe(10)
    expect(r.dica).toMatch(/3 repetições sobrando/)
  })
  it('15 reps com falha não sobe', () => {
    expect(maq([s(10, 15, 0), s(10, 15, 2)]).carga_kg).toBe(10)
  })
  it('sem séries registradas → nada muda', () => {
    expect(progredirMaquina({ series: [s(10, null)], cargaAtual: 10, metaAtual: 12, incremento: 5, historico: [] })).toBeNull()
  })
  it('usa a menor carga quando as séries tiveram cargas diferentes', () => {
    expect(maq([s(15, 15, 3), s(10, 15, 3)]).carga_kg).toBe(15)
  })
})

const pc = (o: Partial<Parameters<typeof progredirPesoCorporal>[0]> & { series: SerieFeita[] }) =>
  progredirPesoCorporal({ seriesEsperadas: 2, metaAtual: 12, inicial: 12, teto: 20, passo: 2, unidade: 'reps', porLado: false, perna: true, dorHoje: false, dorSessaoAnterior: false, ...o })!

describe('7.2 peso corporal', () => {
  it('completou todas as séries → +2 reps', () => {
    expect(pc({ series: [s(null, 12), s(null, 13)] })).toMatchObject({ tipo: 'sobe', meta_reps: 14, carga_kg: null })
  })
  it('não passa do teto', () => {
    expect(pc({ metaAtual: 19, series: [s(null, 19), s(null, 19)] }).meta_reps).toBe(20)
    expect(pc({ metaAtual: 20, series: [s(null, 20), s(null, 20)] })).toMatchObject({ tipo: 'teto', meta_reps: 20 })
  })
  it('faltou uma série → repete', () => {
    expect(pc({ series: [s(null, 12)] })).toMatchObject({ tipo: 'mantem', meta_reps: 12 })
    expect(pc({ series: [s(null, 12), s(null, 10)] }).tipo).toBe('mantem')
  })
  it('prancha sobe 5 s até 60 s', () => {
    const r = pc({ unidade: 'segundos', metaAtual: 20, inicial: 20, teto: 60, passo: 5, perna: false, series: [s(null, 20), s(null, 22)] })
    expect(r.meta_reps).toBe(25)
    expect(r.motivo).toMatch(/25 s/)
  })
  it('dor no joelho hoje → perna não progride', () => {
    expect(pc({ dorHoje: true, series: [s(null, 14), s(null, 14)] })).toMatchObject({ tipo: 'trava', meta_reps: 12 })
  })
  it('dor no joelho não trava o core', () => {
    expect(pc({ perna: false, dorHoje: true, series: [s(null, 12), s(null, 12)] }).tipo).toBe('sobe')
  })
  it('dor em 2 sessões seguidas → volta para a prescrição anterior e pede avaliação', () => {
    const r = pc({ metaAtual: 16, dorHoje: true, dorSessaoAnterior: true, series: [s(null, 16), s(null, 16)] })
    expect(r).toMatchObject({ tipo: 'desce', meta_reps: 14 })
    expect(r.dica).toMatch(/médico ou fisioterapeuta/)
  })
  it('a volta nunca fica abaixo da meta inicial', () => {
    expect(pc({ metaAtual: 12, dorHoje: true, dorSessaoAnterior: true, series: [s(null, 12)] }).meta_reps).toBe(12)
  })
})

/* ---------------------------------------------------------------- calendário */
const ses = (codigo: SessaoCal['codigo'], data: string, extra: Partial<SessaoCal> = {}): SessaoCal =>
  ({ id: `${codigo}-${data}-${Math.random()}`, codigo, data, created_at: `${data}T18:00:00Z`, dor_joelho: false, concluida: true, ...extra })

describe('calendário', () => {
  it('alterna A → B → A e começa no A', () => {
    expect(proximoTreino([])).toBe('A')
    expect(proximoTreino([ses('A', '2026-12-01')])).toBe('B')
    expect(proximoTreino([ses('A', '2026-12-01'), ses('B', '2026-12-02'), ses('LEVE', '2026-12-03')])).toBe('A')
  })
  it('2 dias seguidos de força → hoje seria o 3º', () => {
    const h = '2026-12-08'
    const r = situacaoHoje([ses('A', '2026-12-06'), ses('B', '2026-12-07')], h)
    expect(r).toMatchObject({ seguidosAteOntem: 2, seriaTerceiroDia: true, forcaHoje: false })
    expect(situacaoHoje([ses('B', '2026-12-07')], h).seriaTerceiroDia).toBe(false)
    expect(situacaoHoje([ses('A', '2026-12-06'), ses('LEVE', '2026-12-07')], h).seriaTerceiroDia).toBe(false)
  })
  it('semana do programa', () => {
    expect(semanaDoPrograma('2026-12-01', '2026-12-01')).toBe(1)
    expect(semanaDoPrograma('2026-12-01', '2026-12-07')).toBe(1)
    expect(semanaDoPrograma('2026-12-01', '2026-12-08')).toBe(2)
    expect(semanaDoPrograma('2026-12-01', '2026-12-22')).toBe(4)
  })
  it('segunda-feira da semana', () => {
    expect(inicioSemana('2026-12-08')).toBe('2026-12-07') // terça → segunda
    expect(inicioSemana('2026-12-13')).toBe('2026-12-07') // domingo → segunda anterior
  })
  it('sugere 3 séries só a partir da semana 4, sem dor e com tudo concluído', () => {
    const hoje = '2026-12-29', inicio = '2026-12-01' // semana 5
    const passada = ['2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25']
    const base = passada.map((d, i) => ses(i % 2 ? 'B' : 'A', d))
    expect(sugerirTresSeries({ sessoes: base, hoje, dataInicio: inicio, seriesAtuais: 2 }).sugerir).toBe(true)
    expect(sugerirTresSeries({ sessoes: base, hoje: '2026-12-15', dataInicio: inicio, seriesAtuais: 2 }).sugerir).toBe(false)
    expect(sugerirTresSeries({ sessoes: [...base, ses('LEVE', '2026-12-23', { dor_joelho: true })], hoje, dataInicio: inicio, seriesAtuais: 2 }).sugerir).toBe(false)
    expect(sugerirTresSeries({ sessoes: [...base.slice(1), ses('A', '2026-12-21', { concluida: false })], hoje, dataInicio: inicio, seriesAtuais: 2 }).sugerir).toBe(false)
    expect(sugerirTresSeries({ sessoes: base, hoje, dataInicio: inicio, seriesAtuais: 3 }).sugerir).toBe(false)
  })
  it('resumo semanal: subiram, parados e dor', () => {
    const a1 = ses('A', '2026-11-30'), a2 = ses('A', '2026-12-07', { dor_joelho: true }), b2 = ses('B', '2026-12-08')
    const series = [
      { sessao_id: a1.id, exercicio_id: 1, carga_kg: 10, reps: 15 }, { sessao_id: a2.id, exercicio_id: 1, carga_kg: 15, reps: 12 },
      { sessao_id: a1.id, exercicio_id: 2, carga_kg: 10, reps: 12 }, { sessao_id: a2.id, exercicio_id: 2, carga_kg: 10, reps: 12 },
      { sessao_id: a1.id, exercicio_id: 3, carga_kg: 10, reps: 12 }, { sessao_id: a2.id, exercicio_id: 3, carga_kg: 10, reps: 13 },
    ]
    const r = resumoSemana({ segunda: '2026-12-07', sessoes: [a1, a2, b2], series, meta: 4,
      exercicios: [{ id: 1, nome: 'Supino', tipo: 'maquina' }, { id: 2, nome: 'Puxador', tipo: 'maquina' }, { id: 3, nome: 'Desenv', tipo: 'maquina' }] })
    expect(r).toMatchObject({ feitos: 2, meta: 4, subiram: ['Supino'], parados: ['Puxador'], comDor: 1 })
  })
})

/* ---------------------------------------------------------------- programa + motor, com dados de exemplo */
const programa: Programa = { exercicios: EXERCICIOS, treinoEx: TREINO_EXERCICIOS, codigoDoTreino: Object.fromEntries(TREINOS.map((t) => [t.id, t.codigo])) }
const ex = (slug: string) => EXERCICIOS.find((e) => e.slug === slug)!

describe('programa (seção 5)', () => {
  it('A e B têm 8 exercícios principais cada, na ordem da especificação', () => {
    const principais = (c: string) => TREINO_EXERCICIOS.filter((te) => te.treino_id === TREINOS.find((t) => t.codigo === c)!.id && te.bloco === 'principal')
      .sort((a, b) => a.ordem - b.ordem).map((te) => EXERCICIOS.find((e) => e.id === te.exercicio_id)!.slug)
    expect(principais('A')).toEqual(['peck-deck', 'puxador-alto', 'elevacao-frontal', 'rosca-direta', 'triceps-polia', 'ponte-gluteo', 'elevacao-perna', 'prancha'])
    expect(principais('B')).toEqual(['flexao-inclinada', 'remada-baixa', 'pullover', 'encolhimento', 'rosca-inversa', 'abducao-quadril', 'panturrilha', 'abdominal-crunch'])
  })
  it('tetos de peso corporal (7.2)', () => {
    const teto = (slug: string) => prescricaoBase(programa, ex(slug).id)?.teto
    expect([teto('ponte-gluteo'), teto('elevacao-perna'), teto('abducao-quadril'), teto('panturrilha'), teto('abdominal-crunch'), teto('prancha'), teto('flexao-inclinada')]).toEqual([20, 15, 20, 25, 20, 60, 15])
  })
  it('só usa o que a ME200 faz (sem supino e desenvolvimento) e mantém os ids antigos', () => {
    const usados = new Set(TREINO_EXERCICIOS.map((te) => te.exercicio_id))
    expect(usados.has(ex('supino').id) || usados.has(ex('desenvolvimento').id)).toBe(false)
    expect([ex('supino').id, ex('peck-deck').id, ex('abdominal-crunch').id, ex('flexao-inclinada').id, ex('elevacao-frontal').id]).toEqual([1, 6, 15, 30, 31])
  })
  it('nenhum exercício proibido (agachamento, extensor, flexor) e todo exercício tem GIF e textos', () => {
    for (const e of EXERCICIOS) {
      expect(e.nome).not.toMatch(/agachamento|extensora|flexora|extensor \(perna\)|flexor/i)
      expect(e.gif_url).toMatch(/^gifs\/.+\.gif$/)
      expect(e.passo_a_passo.length).toBeGreaterThanOrEqual(3)
      expect(e.passo_a_passo.length).toBeLessThanOrEqual(6)
      expect(e.erros_comuns.length).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('motor: simulação de algumas sessões', () => {
  const cfg = { ...CONFIG_PADRAO, data_inicio: '2026-12-01' }
  const supino = ex('peck-deck'), ponte = ex('ponte-gluteo')
  const serie = (sessao_id: string, exercicio_id: number, numero: number, carga_kg: number | null, reps: number, rir = 3): Serie =>
    ({ id: `${sessao_id}-${exercicio_id}-${numero}`, sessao_id, exercicio_id, numero, carga_kg, reps, rir })

  it('primeira vez: menor placa e meta inicial', () => {
    const r = recomendacaoAtual(supino, prescricaoBase(programa, supino.id), undefined, cfg)
    expect(r).toMatchObject({ carga_kg: 5, meta: 12, series: 2 })
    expect(recomendacaoAtual(ponte, prescricaoBase(programa, ponte.id), undefined, cfg).meta).toBe(12)
  })

  it('sessão com 15/15 no supino sobe a placa; ponte com dor não progride; Leve não muda nada', () => {
    const s1 = { id: 's1', codigo: 'A' as const, data: '2026-12-01', created_at: '2026-12-01T18:00:00Z', dor_joelho: true }
    const series = [serie('s1', supino.id, 1, 5, 15), serie('s1', supino.id, 2, 5, 15), serie('s1', ponte.id, 1, null, 12), serie('s1', ponte.id, 2, null, 12)]
    const prog = calcularProgressoes({ programa, sessao: s1, series, sessoesAntes: [], seriesAntes: [], progAtual: [], cfg, agora: 'x' })
    expect(prog.find((p) => p.exercicio_id === supino.id)).toMatchObject({ carga_kg: 10, meta_reps: 12 })
    expect(prog.find((p) => p.exercicio_id === ponte.id)).toMatchObject({ meta_reps: 12 })
    expect(prog.find((p) => p.exercicio_id === ponte.id)!.motivo).toMatch(/dor no joelho/)

    const leve = calcularProgressoes({ programa, sessao: { ...s1, id: 'l', codigo: 'LEVE' }, series, sessoesAntes: [], seriesAntes: [], progAtual: prog, cfg })
    expect(leve).toEqual([])
  })

  it('dor em duas sessões de força seguidas reduz a perna', () => {
    const antes = [{ id: 's1', codigo: 'A' as const, data: '2026-12-01', created_at: '2026-12-01T18:00:00Z', dor_joelho: true }]
    const s2 = { id: 's2', codigo: 'A' as const, data: '2026-12-03', created_at: '2026-12-03T18:00:00Z', dor_joelho: true }
    const progAtual = [{ exercicio_id: ponte.id, carga_kg: null, meta_reps: 16, series: 2, motivo: '', dica: null, atualizado_em: '' }]
    const r = calcularProgressoes({ programa, sessao: s2, series: [serie('s2', ponte.id, 1, null, 16), serie('s2', ponte.id, 2, null, 16)], sessoesAntes: antes, seriesAntes: [], progAtual, cfg })
    expect(r[0]).toMatchObject({ meta_reps: 14 })
  })

  it('3 sessões seguidas abaixo de 12 reduzem a carga (com histórico do banco)', () => {
    const datas = ['2026-12-01', '2026-12-03', '2026-12-05']
    const sessoes = datas.map((d, i) => ({ id: `s${i}`, codigo: 'A' as const, data: d, created_at: `${d}T18:00:00Z`, dor_joelho: false }))
    const seriesAntes = [serie('s0', supino.id, 1, 15, 10), serie('s1', supino.id, 1, 15, 11)]
    const progAtual = [{ exercicio_id: supino.id, carga_kg: 15, meta_reps: 12, series: 2, motivo: '', dica: null, atualizado_em: '' }]
    const r = calcularProgressoes({ programa, sessao: sessoes[2], series: [serie('s2', supino.id, 1, 15, 9)], sessoesAntes: sessoes.slice(0, 2), seriesAntes, progAtual, cfg })
    expect(r[0]).toMatchObject({ carga_kg: 10 })
  })

  it('pernas no teto', () => {
    const pernas = EXERCICIOS.filter((e) => e.tipo === 'peso_corporal' && e.grupo === 'inferior')
    const noTeto = pernas.map((e) => ({ exercicio_id: e.id, carga_kg: null, meta_reps: prescricaoBase(programa, e.id)!.teto, series: 2, motivo: '', dica: null, atualizado_em: '' }))
    expect(pernasNoTeto(programa, noTeto)).toBe(true)
    expect(pernasNoTeto(programa, noTeto.slice(1))).toBe(false)
  })
})

it('somarDias atravessa meses', () => {
  expect(somarDias('2026-12-30', 3)).toBe('2027-01-02')
})

it('URL do Supabase colada com caminho a mais vira só o endereço base', async () => {
  const { urlBase } = await import('@/data/supabase')
  expect(urlBase('https://abc.supabase.co/rest/v1/')).toBe('https://abc.supabase.co')
  expect(urlBase(' https://abc.supabase.co ')).toBe('https://abc.supabase.co')
  expect(urlBase('')).toBeUndefined()
})
