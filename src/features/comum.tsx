/** Peças usadas em várias telas: GIF, avisos fixos, prescrição e detalhe do exercício. */
import { useMemo, useState } from 'react'
import { AlertTriangle, ExternalLink, Wind } from 'lucide-react'
import { Badge, Card, CardTitulo, cx } from '@/components/ui'
import type { Exercicio, Serie } from '@/data/tipos'
import { useEstado } from '@/data/store'
import { prescricaoBase, recomendacaoAtual, type Recomendado } from '@/lib/motor'
import { dataCurta } from '@/lib/datas'

export const AVISO_INICIAL = 'Antes de evoluir os exercícios de perna, faça uma avaliação do joelho com médico ou fisioterapeuta. Nas primeiras semanas, se possível, treine com alguém acompanhando a execução.'
export const AVISO_DOR = 'Se sentir dor (não confundir com cansaço do músculo), pare este exercício hoje.'
export const AVISO_PERNAS_TETO = 'Você está pronto para a próxima etapa de perna. Confirme com o médico/fisioterapeuta antes.'

export const kg = (n: number | null | undefined) => (n == null ? '—' : `${String(Math.round(n * 100) / 100).replace('.', ',')} kg`)

export function unidade(ex: Exercicio, n: number) {
  if (ex.unidade === 'segundos') return `${n} s`
  return `${n} reps${ex.por_lado ? ' por perna' : ''}`
}

/** "5 kg · 2 × 12 reps" ou "2 × 20 s". */
export function textoPrescricao(ex: Exercicio, r: Recomendado) {
  const series = `${r.series} × ${unidade(ex, r.meta)}`
  return ex.tipo === 'maquina' ? `${kg(r.carga_kg)} · ${series}` : series
}

export function useRecomendacao(ex: Exercicio | undefined): Recomendado | null {
  const { programa, progressao, config } = useEstado()
  return useMemo(() => {
    if (!ex || (ex.tipo !== 'maquina' && ex.tipo !== 'peso_corporal')) return null
    return recomendacaoAtual(ex, prescricaoBase(programa, ex.id), progressao.find((p) => p.exercicio_id === ex.id), config)
  }, [ex, programa, progressao, config])
}

export function Gif({ ex, className, grande = false }: { ex: Exercicio; className?: string; grande?: boolean }) {
  const [falhou, setFalhou] = useState(false)
  if (!ex.gif_url || falhou) {
    return <div className={cx('grid place-items-center bg-sunken text-faint text-sm rounded-lg', grande ? 'aspect-[3/2]' : 'aspect-[3/2]', className)}>sem animação</div>
  }
  return (
    <img src={ex.gif_url} alt={`Animação: ${ex.nome}`} loading="lazy" onError={() => setFalhou(true)}
      className={cx('w-full aspect-[3/2] object-cover rounded-lg bg-[#eef1f7]', className)} />
  )
}

export function AvisoDor({ className }: { className?: string }) {
  return (
    <p className={cx('flex gap-2 rounded-lg bg-fire-soft px-3 py-2.5 text-[14px] text-fire', className)}>
      <AlertTriangle size={18} className="shrink-0 mt-0.5" />{AVISO_DOR}
    </p>
  )
}

const ROTULO_TIPO: Record<Exercicio['tipo'], string> = { maquina: 'Máquina', peso_corporal: 'Peso do corpo', alongamento: 'Alongamento', aquecimento: 'Aquecimento' }
export const rotuloTipo = (t: Exercicio['tipo']) => ROTULO_TIPO[t]

/** Conteúdo completo de um exercício (tela de detalhe e janela durante o treino). */
export function DetalheExercicio({ ex, historico = true }: { ex: Exercicio; historico?: boolean }) {
  const rec = useRecomendacao(ex)
  const busca = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.nome_en ?? ex.nome} how to`)}`
  return (
    <div className="flex flex-col gap-5">
      <Gif ex={ex} grande />
      <div>
        <div className="flex flex-wrap gap-1.5 mb-2">
          <Badge tom="brand">{rotuloTipo(ex.tipo)}</Badge>
          {ex.grupo === 'inferior' && <Badge tom="warn">Perna</Badge>}
        </div>
        <h2 className="titulo text-2xl leading-tight">{ex.nome}</h2>
        {ex.nome_en && <p className="text-muted mt-0.5">Em inglês: <b className="text-ink font-medium">{ex.nome_en}</b></p>}
      </div>

      {rec && (
        <div className="rounded-xl border border-brand/30 bg-brand-soft p-4">
          <p className="rotulo !text-brand">Próxima vez</p>
          <p className="titulo text-xl mt-1 num">{textoPrescricao(ex, rec)}</p>
          {rec.motivo && <p className="text-[14px] text-muted mt-1">{rec.motivo}</p>}
          {rec.dica && <p className="text-[14px] text-fire mt-1">{rec.dica}</p>}
        </div>
      )}

      <section>
        <h3 className="font-semibold mb-1.5">Músculos</h3>
        <p className="text-[15px]"><b>Principal:</b> {ex.musculos_principais.join(', ')}</p>
        {ex.musculos_secundarios.length > 0 && <p className="text-[15px] text-muted">Também trabalha: {ex.musculos_secundarios.join(', ')}</p>}
      </section>

      <section>
        <h3 className="font-semibold mb-2">Passo a passo</h3>
        <ol className="flex flex-col gap-2.5">
          {ex.passo_a_passo.map((p, i) => (
            <li key={i} className="flex gap-3 text-[15.5px] leading-snug">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-brand-ink text-[13px] font-bold">{i + 1}</span>
              <span className="pt-0.5">{p}</span>
            </li>
          ))}
        </ol>
      </section>

      {ex.dica_estacao && <p className="rounded-lg border border-line bg-sunken px-3 py-2.5 text-[14.5px]"><b>Na estação:</b> {ex.dica_estacao}</p>}

      <section>
        <h3 className="font-semibold mb-2">Erros comuns</h3>
        <ul className="flex flex-col gap-1.5">
          {ex.erros_comuns.map((e, i) => <li key={i} className="flex gap-2 text-[15px]"><span className="text-bad font-bold">✕</span>{e}</li>)}
        </ul>
      </section>

      {ex.respiracao && (
        <p className="flex gap-2 text-[15px]"><Wind size={18} className="shrink-0 mt-0.5 text-brand" /><span><b>Respiração:</b> {ex.respiracao}</span></p>
      )}

      <AvisoDor />

      <a href={ex.video_url ?? busca} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-brand">
        <ExternalLink size={15} />{ex.video_url ? 'Ver vídeo' : `Ver vídeos no YouTube (“${ex.nome_en ?? ex.nome}”)`}
      </a>

      {historico && (ex.tipo === 'maquina' || ex.tipo === 'peso_corporal') && <HistoricoExercicio ex={ex} />}
    </div>
  )
}

/** Últimas sessões deste exercício: data, carga e reps de cada série. */
export function HistoricoExercicio({ ex }: { ex: Exercicio }) {
  const { sessoes, series } = useEstado()
  const linhas = useMemo(() => {
    const porSessao = new Map<string, Serie[]>()
    for (const s of series) if (s.exercicio_id === ex.id) porSessao.set(s.sessao_id, [...(porSessao.get(s.sessao_id) ?? []), s])
    return sessoes.filter((s) => porSessao.has(s.id))
      .sort((a, b) => (b.data === a.data ? b.created_at.localeCompare(a.created_at) : b.data.localeCompare(a.data)))
      .slice(0, 12)
      .map((s) => ({ sessao: s, series: porSessao.get(s.id)!.sort((a, b) => a.numero - b.numero) }))
  }, [sessoes, series, ex.id])

  return (
    <Card className="!p-4">
      <CardTitulo titulo="Histórico deste exercício" sub={linhas.length ? 'Últimas sessões' : undefined} />
      {!linhas.length ? <p className="text-muted text-[14px]">Ainda não registrado. Depois do primeiro treino, aparece aqui.</p> : (
        <ul className="flex flex-col divide-y divide-line">
          {linhas.map(({ sessao, series: ss }) => (
            <li key={sessao.id} className="py-2.5 flex items-center gap-3 text-[14.5px]">
              <span className="w-12 text-muted num">{dataCurta(sessao.data)}</span>
              <span className="flex-1 flex flex-wrap gap-1.5">
                {ss.map((s) => (
                  <span key={s.id} className="rounded-md bg-sunken px-2 py-0.5 num">
                    {ex.tipo === 'maquina' && s.carga_kg != null ? `${kg(s.carga_kg)} × ` : ''}{s.reps ?? '—'}{ex.unidade === 'segundos' ? ' s' : ''}
                    {s.rir != null && <span className="text-faint"> · RIR {s.rir}</span>}
                  </span>
                ))}
              </span>
              {sessao.dor_joelho && <Badge tom="bad">dor</Badge>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
