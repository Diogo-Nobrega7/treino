import { useMemo, useState } from 'react'
import { CheckCircle2, Feather } from 'lucide-react'
import { Button, Card, Textarea, cx, toast } from '@/components/ui'
import { link } from '@/app/routes'
import { finalizarSessao, useEstado } from '@/data/store'
import { useCalendario } from '@/features/useCalendario'
import { hoje } from '@/lib/datas'
import { Checklist, type ItemLista } from './Checklist'

/** 5.5 — Sessão Leve (dias sem força, ~15 min). Se o joelho estiver doendo, só os alongamentos. */
export function LevePage() {
  const { treinos, treinoEx, exercicios } = useEstado()
  const c = useCalendario()
  const leve = treinos.find((t) => t.codigo === 'LEVE')
  const todos: ItemLista[] = useMemo(() => treinoEx.filter((te) => te.treino_id === leve?.id).sort((a, b) => a.ordem - b.ordem)
    .map((te) => ({ te, ex: exercicios.find((e) => e.id === te.exercicio_id)! })).filter((x) => x.ex), [treinoEx, exercicios, leve])

  const [dor, setDor] = useState<boolean | null>(null)
  const [marcados, setMarcados] = useState<boolean[]>([])
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [salvo, setSalvo] = useState(false)
  const itens = dor ? todos.filter((x) => x.te.bloco === 'alongamento') : todos

  async function salvar() {
    if (!leve || dor == null) return
    setSalvando(true)
    try {
      await finalizarSessao({ treinoId: leve.id, data: hoje(), dor_joelho: dor, observacao: obs, concluida: itens.every((_, i) => marcados[i]), series: [] })
      setSalvo(true)
    } catch (e) { toast((e as Error).message, 'erro') } finally { setSalvando(false) }
  }

  if (salvo) return (
    <div className="flex flex-col gap-5">
      <div className="hero rounded-2xl p-6 text-white">
        <CheckCircle2 size={36} className="text-[#4ADE80]" />
        <h1 className="titulo text-[30px] mt-2">Sessão Leve registrada</h1>
        <p className="text-white/80 mt-1">Ela não conta como treino de força: o próximo continua sendo o Treino {c.proximo}.</p>
      </div>
      <a href={link('inicio')} className="h-14 rounded-xl bg-brand text-brand-ink grid place-items-center text-[17px] font-semibold">Voltar ao início</a>
    </div>
  )

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="rotulo !text-brand flex items-center gap-1.5"><Feather size={13} />Opcional · ~15 min</p>
        <h1 className="titulo text-[30px] leading-tight mt-1">Sessão Leve</h1>
        <p className="text-muted mt-1">Para os dias sem treino de força: movimenta o corpo, ajuda a recuperar e fortalece o quadril sem carga. Não mexe na progressão.</p>
      </div>
      {c.leveHoje && <p className="rounded-lg bg-sunken p-3 text-[14.5px]">Você já registrou uma Sessão Leve hoje.</p>}

      <Card>
        <p className="font-semibold text-[17px]">Seu joelho está doendo hoje?</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button type="button" onClick={() => { setDor(false); setMarcados([]) }} aria-pressed={dor === false} className={cx('h-14 rounded-xl border text-[17px] font-semibold', dor === false ? 'bg-ok text-white border-ok' : 'border-line')}>Não</button>
          <button type="button" onClick={() => { setDor(true); setMarcados([]) }} aria-pressed={dor === true} className={cx('h-14 rounded-xl border text-[17px] font-semibold', dor === true ? 'bg-bad text-white border-bad' : 'border-line')}>Sim</button>
        </div>
        {dor && <p className="mt-3 text-[15px] text-fire">Com dor no joelho, hoje faça só os alongamentos (sem nenhum que doa).</p>}
      </Card>

      {dor != null && (
        <>
          <Checklist itens={itens} marcados={marcados} onMarcar={(i, v) => setMarcados((m) => { const n = [...m]; n[i] = v; return n })} />
          <label className="flex flex-col gap-1.5">
            <span className="text-[14px] font-medium text-muted">Observação (opcional)</span>
            <Textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} />
          </label>
          <Button className="!h-14 !text-[17px]" disabled={salvando || !marcados.some(Boolean)} onClick={salvar}>{salvando ? 'Salvando…' : 'Registrar Sessão Leve'}</Button>
        </>
      )}
    </div>
  )
}
