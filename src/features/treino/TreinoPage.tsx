import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowDown, ArrowUp, Check, CheckCircle2, Feather, Flag, Info, Minus, Play, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Modal, Textarea, cx, toast } from '@/components/ui'
import { link } from '@/app/routes'
import { finalizarSessao, useEstado } from '@/data/store'
import type { Exercicio, Progressao, TreinoExercicio } from '@/data/tipos'
import { AvisoDor, DetalheExercicio, Gif, kg, textoPrescricao, unidade, useRecomendacao } from '@/features/comum'
import { useCalendario } from '@/features/useCalendario'
import { prescricaoBase, recomendacaoAtual } from '@/lib/motor'
import { hoje } from '@/lib/datas'
import { Checklist, type ItemLista } from './Checklist'
import { BarraDescanso, iniciarDescanso, pararDescanso } from './Descanso'
import { gravarRascunho, useRascunho, type Rascunho, type SerieRascunho } from './rascunho'

/** Mantém a tela acesa durante o treino (quando o navegador permite). */
function useTelaAcesa(ativo: boolean) {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return
    let trava: WakeLockSentinel | null = null
    const pedir = () => navigator.wakeLock.request('screen').then((t) => { trava = t }).catch(() => { /* negado */ })
    pedir()
    const voltar = () => { if (document.visibilityState === 'visible') pedir() }
    document.addEventListener('visibilitychange', voltar)
    return () => { document.removeEventListener('visibilitychange', voltar); trava?.release().catch(() => {}) }
  }, [ativo])
}

function useItens(treinoId: number | undefined) {
  const { treinoEx, exercicios } = useEstado()
  return useMemo(() => {
    const doTreino = treinoEx.filter((te) => te.treino_id === treinoId).sort((a, b) => a.ordem - b.ordem)
    const com = (b: TreinoExercicio['bloco']): ItemLista[] => doTreino.filter((te) => te.bloco === b)
      .map((te) => ({ te, ex: exercicios.find((e) => e.id === te.exercicio_id)! })).filter((x) => x.ex)
    return { aquecimento: com('aquecimento'), principais: com('principal'), alongamento: com('alongamento') }
  }, [treinoEx, exercicios, treinoId])
}

export function TreinoPage() {
  const rascunho = useRascunho()
  // Fica aqui (e não dentro do treino em andamento): ao salvar, o rascunho some, mas o resultado continua na tela.
  const [resultado, setResultado] = useState<Progressao[] | null>(null)
  useTelaAcesa(!!rascunho)
  if (resultado) return <Resultado prog={resultado} onFechar={() => { setResultado(null); location.hash = link('inicio') }} />
  return rascunho ? <EmAndamento r={rascunho} onSalvo={setResultado} /> : <AntesDeComecar />
}

/* ---------------------------------------------------------------- antes de começar */
function AntesDeComecar() {
  const estado = useEstado()
  const { treinos, config, programa, progressao } = estado
  const c = useCalendario()
  const [codigo, setCodigo] = useState<'A' | 'B'>(c.proximo)
  const treino = treinos.find((t) => t.codigo === codigo)
  const itens = useItens(treino?.id)

  function comecar() {
    if (!treino) return
    const series: Rascunho['series'] = {}
    for (const { ex } of itens.principais) {
      const r = recomendacaoAtual(ex, prescricaoBase(programa, ex.id), progressao.find((p) => p.exercicio_id === ex.id), config)
      series[ex.id] = Array.from({ length: r.series }, () => ({ carga: ex.registra_carga ? (r.carga_kg ?? (ex.tipo === 'maquina' ? config.incremento_placa_kg : null)) : null, reps: r.meta, rir: null, feita: false }))
    }
    gravarRascunho({
      treinoId: treino.id, data: hoje(), iniciadoEm: new Date().toISOString(),
      aquecimento: itens.aquecimento.map(() => false), alongamento: itens.alongamento.map(() => false), series,
    })
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="rotulo !text-brand">Semana {c.semana} · {config.series_por_exercicio} séries por exercício</p>
        <h1 className="titulo text-[30px] leading-tight mt-1">Treino {codigo}</h1>
        <p className="text-muted mt-1">Pela sequência, o próximo é o <b className="text-ink">{c.proximo}</b>. Dá para trocar se precisar.</p>
      </div>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Escolher treino">
        {(['A', 'B'] as const).map((x) => (
          <button key={x} type="button" onClick={() => setCodigo(x)} aria-pressed={codigo === x}
            className={cx('h-14 rounded-xl text-[18px] font-semibold border transition-colors', codigo === x ? 'bg-brand text-brand-ink border-brand' : 'bg-surface border-line text-muted')}>
            Treino {x}{x === c.proximo && <span className="ml-1.5 text-[12px] font-medium opacity-80">(próximo)</span>}
          </button>
        ))}
      </div>

      {c.situacao.seriaTerceiroDia && (
        <Card className="!border-warn/50 !bg-fire-soft">
          <p className="flex gap-2 font-semibold text-warn"><AlertTriangle size={20} className="shrink-0" />Seria o 3º dia seguido de força</p>
          <p className="text-[15px] mt-2">Você treinou força nos últimos {c.situacao.seguidosAteOntem} dias. O programa usa no máximo 2 dias seguidos, para o músculo (e o joelho) recuperar. Hoje, prefira a Sessão Leve.</p>
          <a href={link('treino', 'leve')} className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-4 text-brand-ink font-semibold"><Feather size={17} />Ir para a Sessão Leve</a>
        </Card>
      )}
      {c.situacao.forcaHoje && (
        <Card className="!border-warn/50">
          <p className="flex gap-2 font-semibold"><Info size={20} className="shrink-0 text-brand" />Você já fez um treino de força hoje.</p>
          <p className="text-[15px] text-muted mt-1">Um treino por dia é suficiente. Só comece outro se o primeiro foi registrado por engano.</p>
        </Card>
      )}

      <Card className="!p-4">
        <p className="font-semibold mb-3">O que vem hoje</p>
        <ol className="flex flex-col gap-2.5">
          <li className="text-[15px] text-muted">1. Aquecimento (~8 min)</li>
          {itens.principais.map(({ te, ex }, i) => <Linha key={te.id} n={i + 2} ex={ex} />)}
          <li className="text-[15px] text-muted">{itens.principais.length + 2}. Alongamento final (~8 min)</li>
        </ol>
      </Card>

      <Button className="!h-14 !text-[18px] !rounded-xl" icone={<Play size={20} />} onClick={comecar}>Começar Treino {codigo}</Button>
    </div>
  )
}

function Linha({ n, ex }: { n: number; ex: Exercicio }) {
  const r = useRecomendacao(ex)
  return (
    <li className="flex items-center gap-3">
      <img src={ex.gif_url ?? ''} alt="" loading="lazy" className="h-12 w-16 rounded-md object-cover bg-[#eef1f7]" />
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-medium leading-tight">{n}. {ex.nome}</span>
        {r && <span className="block text-[13.5px] text-muted num">{textoPrescricao(ex, r)}</span>}
      </span>
    </li>
  )
}

/* ---------------------------------------------------------------- em andamento */
function EmAndamento({ r, onSalvo }: { r: Rascunho; onSalvo: (p: Progressao[]) => void }) {
  const { treinos, config } = useEstado()
  const treino = treinos.find((t) => t.id === r.treinoId)
  const itens = useItens(r.treinoId)
  const [terminar, setTerminar] = useState(false)
  const [cancelar, setCancelar] = useState(false)

  const mudar = (f: (r: Rascunho) => Rascunho) => gravarRascunho(f(r))
  const totalSeries = Object.values(r.series).reduce((n, s) => n + s.length, 0)
  const feitas = Object.values(r.series).reduce((n, s) => n + s.filter((x) => x.feita).length, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="rotulo !text-brand">Em andamento</p>
          <h1 className="titulo text-[30px] leading-tight">{treino?.nome}</h1>
          <p className="text-muted num">{feitas} de {totalSeries} séries feitas</p>
        </div>
        <button type="button" onClick={() => setCancelar(true)} className="h-10 rounded-lg px-3 text-[14px] text-muted hover:bg-sunken flex items-center gap-1.5"><Trash2 size={15} />Descartar</button>
      </div>
      <div className="h-2 rounded-full bg-sunken overflow-hidden -mt-3"><div className="h-full bg-ok transition-[width] duration-500" style={{ width: `${totalSeries ? (feitas / totalSeries) * 100 : 0}%` }} /></div>

      <section>
        <h2 className="titulo text-xl mb-1">1. Aquecimento</h2>
        <p className="text-muted text-[14.5px] mb-3">~8 minutos. Toque para marcar.</p>
        <Checklist itens={itens.aquecimento} marcados={r.aquecimento} onMarcar={(i, v) => mudar((x) => ({ ...x, aquecimento: x.aquecimento.map((m, j) => (j === i ? v : m)) }))} />
      </section>

      {itens.principais.map(({ te, ex }, i) => (
        <CartaoExercicio key={te.id} n={i + 2} ex={ex} series={r.series[ex.id] ?? []} incremento={config.incremento_placa_kg}
          onMudar={(s) => mudar((x) => ({ ...x, series: { ...x.series, [ex.id]: s } }))} descanso={config.descanso_seg} />
      ))}

      <section>
        <h2 className="titulo text-xl mb-1">{itens.principais.length + 2}. Alongamento final</h2>
        <p className="text-muted text-[14.5px] mb-3">~8 minutos. Sem balanço: segure parado, sem dor.</p>
        <Checklist itens={itens.alongamento} marcados={r.alongamento} onMarcar={(i, v) => mudar((x) => ({ ...x, alongamento: x.alongamento.map((m, j) => (j === i ? v : m)) }))} />
      </section>

      <Button className="!h-14 !text-[18px] !rounded-xl" icone={<Flag size={20} />} onClick={() => { pararDescanso(); setTerminar(true) }}>Terminar treino</Button>

      <BarraDescanso />
      <Terminar aberto={terminar} r={r} principais={itens.principais.map((x) => x.ex)} onFechar={() => setTerminar(false)} onSalvo={(p) => { setTerminar(false); window.scrollTo({ top: 0 }); onSalvo(p) }} />
      <Modal aberto={cancelar} titulo="Descartar este treino?" onFechar={() => setCancelar(false)}>
        <p className="text-[15px]">As séries anotadas hoje serão apagadas e nada será salvo.</p>
        <div className="mt-5 flex gap-2 justify-end">
          <Button variante="secundario" onClick={() => setCancelar(false)}>Voltar</Button>
          <Button variante="perigo" icone={<Trash2 size={15} />} onClick={() => { pararDescanso(); gravarRascunho(null); setCancelar(false) }}>Descartar</Button>
        </div>
      </Modal>
    </div>
  )
}

/* ---------------------------------------------------------------- cartão de cada exercício */
function Passo({ rotulo, valor, onValor, passo, sufixo, min = 0 }: { rotulo: string; valor: number | null; onValor: (v: number | null) => void; passo: number; sufixo?: string; min?: number }) {
  const v = valor ?? 0
  const arred = (n: number) => Math.round(n * 100) / 100
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="text-[12.5px] font-medium text-muted">{rotulo}</span>
      <div className="flex items-stretch h-12 rounded-lg border border-line bg-sunken/60 overflow-hidden">
        <button type="button" aria-label={`Menos ${rotulo}`} onClick={() => onValor(Math.max(min, arred(v - passo)))} className="w-11 grid place-items-center text-muted active:bg-line"><Minus size={18} /></button>
        <label className="flex-1 flex items-center justify-center min-w-0">
          <input type="number" inputMode="decimal" value={valor ?? ''} aria-label={rotulo}
            onChange={(e) => onValor(e.target.value === '' ? null : Math.max(min, Number(e.target.value.replace(',', '.'))))}
            className="w-full min-w-0 bg-transparent text-center text-[20px] font-semibold num focus:outline-none" />
          {sufixo && <span className="pr-1 text-[13px] text-faint">{sufixo}</span>}
        </label>
        <button type="button" aria-label={`Mais ${rotulo}`} onClick={() => onValor(arred(v + passo))} className="w-11 grid place-items-center text-muted active:bg-line"><Plus size={18} /></button>
      </div>
    </div>
  )
}

function CartaoExercicio({ n, ex, series, onMudar, incremento, descanso }: {
  n: number; ex: Exercicio; series: SerieRascunho[]; onMudar: (s: SerieRascunho[]) => void; incremento: number; descanso: number
}) {
  const rec = useRecomendacao(ex)
  const [detalhe, setDetalhe] = useState(false)
  const tudo = series.length > 0 && series.every((s) => s.feita)
  const set = (i: number, campos: Partial<SerieRascunho>) => onMudar(series.map((s, j) => (j === i ? { ...s, ...campos } : s)))

  function feita(i: number) {
    const s = series[i]
    if (s.reps == null) return toast('Anote as repetições antes.', 'erro')
    // A próxima série herda a carga desta (se mudou no meio).
    const novas = series.map((x, j) => (j === i ? { ...x, feita: true } : j === i + 1 && !x.feita && ex.registra_carga ? { ...x, carga: s.carga } : x))
    onMudar(novas)
    iniciarDescanso(descanso)
  }

  return (
    <section className={cx('card p-4 flex flex-col gap-4', tudo && '!border-ok/40')}>
      <div className="flex items-start gap-3">
        <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-[14px] font-bold', tudo ? 'bg-ok text-white' : 'bg-brand-soft text-brand')}>{tudo ? <Check size={17} strokeWidth={3} /> : n}</span>
        <div className="flex-1 min-w-0">
          <h2 className="titulo text-[20px] leading-tight">{ex.nome}</h2>
          {ex.nome_en && <p className="text-[13px] text-faint">{ex.nome_en}</p>}
        </div>
        <button type="button" onClick={() => setDetalhe(true)} className="h-10 shrink-0 rounded-lg border border-line px-3 text-[14px] font-medium flex items-center gap-1.5 hover:bg-sunken"><Info size={16} />Como fazer</button>
      </div>

      <button type="button" onClick={() => setDetalhe(true)} aria-label={`Abrir detalhes de ${ex.nome}`}><Gif ex={ex} /></button>

      {rec && (
        <div className="rounded-xl bg-brand-soft p-3.5">
          <p className="titulo text-[22px] leading-tight num">{textoPrescricao(ex, rec)}</p>
          <p className="text-[14px] text-muted mt-1">{rec.motivo}</p>
          {rec.dica && <p className="text-[14px] text-fire mt-1">{rec.dica}</p>}
          {ex.tipo === 'maquina' && <p className="text-[13px] text-faint mt-1.5">Faixa: 12 a 15 reps, terminando com ~3 sobrando (RIR 3).</p>}
        </div>
      )}

      <ol className="flex flex-col gap-3">
        {series.map((s, i) => (
          <li key={i} className={cx('rounded-xl border p-3 flex flex-col gap-3', s.feita ? 'border-ok/40 bg-ok-soft' : 'border-line')}>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Série {i + 1}</span>
              {s.feita && <Badge tom="ok"><Check />feita</Badge>}
            </div>
            <div className={cx('grid gap-2', ex.registra_carga ? 'grid-cols-2' : 'grid-cols-1')}>
              {ex.registra_carga && <Passo rotulo="Carga" sufixo="kg" passo={incremento} valor={s.carga} onValor={(v) => set(i, { carga: v })} />}
              <Passo rotulo={ex.unidade === 'segundos' ? 'Segundos' : ex.por_lado ? 'Reps (por perna)' : 'Repetições'} passo={ex.unidade === 'segundos' ? 5 : 1}
                valor={s.reps} onValor={(v) => set(i, { reps: v == null ? null : Math.round(v) })} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-muted mb-1">Quantas repetições ainda sobravam? (RIR)</p>
              <div className="grid grid-cols-6 gap-1.5" role="group" aria-label={`RIR da série ${i + 1}`}>
                {[0, 1, 2, 3, 4, 5].map((v) => (
                  <button key={v} type="button" onClick={() => set(i, { rir: s.rir === v ? null : v })} aria-pressed={s.rir === v}
                    className={cx('h-11 rounded-lg text-[17px] font-semibold num border transition-colors',
                      s.rir === v ? (v === 0 ? 'bg-bad text-white border-bad' : 'bg-brand text-brand-ink border-brand') : 'border-line bg-surface text-muted')}>
                    {v}{v === 5 ? '+' : ''}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-faint mt-1">0 = não dava mais nenhuma · 3 = o ideal</p>
            </div>
            {s.feita
              ? <button type="button" onClick={() => set(i, { feita: false })} className="h-10 text-[14px] text-muted">Desfazer “feita”</button>
              : <Button className="!h-12 !text-[16px]" icone={<CheckCircle2 size={18} />} onClick={() => feita(i)}>Série feita · descansar</Button>}
          </li>
        ))}
      </ol>

      <AvisoDor />

      <Modal aberto={detalhe} titulo={ex.nome} onFechar={() => setDetalhe(false)}>
        <DetalheExercicio ex={ex} />
      </Modal>
    </section>
  )
}

/* ---------------------------------------------------------------- terminar e resultado */
function Terminar({ aberto, r, principais, onFechar, onSalvo }: { aberto: boolean; r: Rascunho; principais: Exercicio[]; onFechar: () => void; onSalvo: (p: Progressao[]) => void }) {
  const [dor, setDor] = useState<boolean | null>(null)
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)
  const faltam = principais.filter((ex) => !(r.series[ex.id] ?? []).every((s) => s.feita))
  const nenhuma = principais.every((ex) => !(r.series[ex.id] ?? []).some((s) => s.feita))

  async function salvar() {
    if (dor == null) return toast('Responda se sentiu dor no joelho.', 'erro')
    setSalvando(true)
    try {
      const series = principais.flatMap((ex) => (r.series[ex.id] ?? []).map((s, i) => ({ s, i })).filter(({ s }) => s.feita).map(({ s, i }) => ({
        exercicio_id: ex.id, numero: i + 1, carga_kg: ex.registra_carga ? s.carga : null, reps: s.reps, rir: s.rir,
      })))
      const prog = await finalizarSessao({ treinoId: r.treinoId, data: r.data, dor_joelho: dor, observacao: obs, concluida: faltam.length === 0, series })
      gravarRascunho(null)
      onSalvo(prog)
    } catch (e) {
      toast(`Não salvou: ${(e as Error).message}. O treino continua guardado no aparelho; tente de novo.`, 'erro')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal aberto={aberto} titulo="Terminar treino" onFechar={onFechar}>
      <div className="flex flex-col gap-5">
        {nenhuma ? <p className="rounded-lg bg-fire-soft p-3 text-[15px] text-fire">Nenhuma série foi marcada como feita. Marque “Série feita” em cada série que você fez.</p>
          : faltam.length > 0 && <p className="rounded-lg bg-sunken p-3 text-[14.5px]">Ficaram séries sem marcar em: <b>{faltam.map((e) => e.nome).join(', ')}</b>. Se terminar agora, o treino fica como incompleto.</p>}
        <div>
          <p className="font-semibold text-[17px]">Sentiu dor no joelho hoje?</p>
          <p className="text-[13.5px] text-muted">Dor, não cansaço do músculo. Se sim, os exercícios de perna não sobem na próxima vez.</p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button type="button" onClick={() => setDor(false)} aria-pressed={dor === false} className={cx('h-14 rounded-xl border text-[17px] font-semibold', dor === false ? 'bg-ok text-white border-ok' : 'border-line')}>Não</button>
            <button type="button" onClick={() => setDor(true)} aria-pressed={dor === true} className={cx('h-14 rounded-xl border text-[17px] font-semibold', dor === true ? 'bg-bad text-white border-bad' : 'border-line')}>Sim</button>
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-medium text-muted">Observação (opcional)</span>
          <Textarea rows={3} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: dormi mal, a máquina do supino estava pesada…" />
        </label>
        <Button className="!h-14 !text-[17px]" disabled={salvando || nenhuma} onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar treino'}</Button>
      </div>
    </Modal>
  )
}

function Resultado({ prog, onFechar }: { prog: Progressao[]; onFechar: () => void }) {
  const { exercicios } = useEstado()
  const icone = (p: Progressao) => /sobe/.test(p.motivo ?? '') ? <ArrowUp size={16} className="text-ok" /> : /desce|volta/.test(p.motivo ?? '') ? <ArrowDown size={16} className="text-bad" /> : <Minus size={16} className="text-faint" />
  return (
    <div className="flex flex-col gap-5">
      <div className="hero rounded-2xl p-6 text-white">
        <CheckCircle2 size={36} className="text-[#4ADE80]" />
        <h1 className="titulo text-[30px] mt-2">Treino salvo!</h1>
        <p className="text-white/80 mt-1">Abaixo, o que muda na próxima vez de cada exercício.</p>
      </div>
      <Card className="!p-4">
        <ul className="flex flex-col divide-y divide-line">
          {prog.map((p) => {
            const ex = exercicios.find((e) => e.id === p.exercicio_id)!
            return (
              <li key={p.exercicio_id} className="py-3 flex gap-3">
                <span className="mt-1">{icone(p)}</span>
                <div className="min-w-0">
                  <p className="font-semibold">{ex.nome} <span className="text-muted font-normal num">→ {ex.tipo === 'maquina' ? `${kg(p.carga_kg)} · ` : ''}{p.meta_reps != null ? unidade(ex, p.meta_reps) : ''}</span></p>
                  <p className="text-[14px] text-muted">{p.motivo}</p>
                  {p.dica && <p className="text-[14px] text-fire">{p.dica}</p>}
                </div>
              </li>
            )
          })}
          {!prog.length && <li className="py-3 text-muted">Nenhuma série registrada: nada muda.</li>}
        </ul>
      </Card>
      <Button className="!h-14 !text-[17px]" onClick={onFechar}>Voltar ao início</Button>
    </div>
  )
}
