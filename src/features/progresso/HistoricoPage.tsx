import { useMemo, useState } from 'react'
import { ChevronDown, History, Trash2 } from 'lucide-react'
import { Badge, Button, Cabecalho, Modal, Vazio, cx, toast } from '@/components/ui'
import { apagarSessao, useEstado } from '@/data/store'
import type { Sessao } from '@/data/tipos'
import { kg } from '@/features/comum'
import { dataLonga } from '@/lib/datas'

export function HistoricoPage() {
  const { sessoes, treinos } = useEstado()
  const [apagar, setApagar] = useState<Sessao | null>(null)
  const lista = useMemo(() => [...sessoes].sort((a, b) => (b.data === a.data ? b.created_at.localeCompare(a.created_at) : b.data.localeCompare(a.data))), [sessoes])
  const nome = (id: number) => treinos.find((t) => t.id === id)?.nome ?? 'Treino'

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Histórico" sub="Todas as sessões salvas. Toque para ver as séries." />
      {!lista.length ? <Vazio icone={<History size={22} />} titulo="Nenhuma sessão ainda" texto="Quando você terminar o primeiro treino, ele aparece aqui." /> : (
        <ul className="flex flex-col gap-2">
          {lista.map((s) => <ItemSessao key={s.id} s={s} nome={nome(s.treino_id)} onApagar={() => setApagar(s)} />)}
        </ul>
      )}
      <Modal aberto={!!apagar} titulo="Apagar esta sessão?" onFechar={() => setApagar(null)}>
        <p className="text-[15px]">A sessão e as séries dela serão apagadas. A recomendação atual de cada exercício não volta atrás sozinha: se precisar, ajuste a carga no próximo treino.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variante="secundario" onClick={() => setApagar(null)}>Voltar</Button>
          <Button variante="perigo" icone={<Trash2 size={15} />} onClick={() => { apagarSessao(apagar!.id).then(() => toast('Sessão apagada')).catch((e) => toast(e.message, 'erro')); setApagar(null) }}>Apagar</Button>
        </div>
      </Modal>
    </div>
  )
}

function ItemSessao({ s, nome, onApagar }: { s: Sessao; nome: string; onApagar: () => void }) {
  const { series, exercicios } = useEstado()
  const [aberta, setAberta] = useState(false)
  const daSessao = series.filter((x) => x.sessao_id === s.id)
  const porEx = [...new Set(daSessao.map((x) => x.exercicio_id))].map((id) => ({ ex: exercicios.find((e) => e.id === id)!, ss: daSessao.filter((x) => x.exercicio_id === id).sort((a, b) => a.numero - b.numero) })).filter((x) => x.ex)
  return (
    <li className="card overflow-hidden">
      <button type="button" onClick={() => setAberta(!aberta)} aria-expanded={aberta} className="w-full flex items-center gap-3 p-4 text-left">
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{nome}</p>
          <p className="text-[14px] text-muted">{dataLonga(s.data)}{daSessao.length > 0 && ` · ${daSessao.length} séries`}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {s.dor_joelho && <Badge tom="bad">dor no joelho</Badge>}
          {!s.concluida && <Badge tom="warn">incompleto</Badge>}
        </div>
        <ChevronDown size={18} className={cx('text-faint transition-transform', aberta && 'rotate-180')} />
      </button>
      {aberta && (
        <div className="border-t border-line px-4 py-3 flex flex-col gap-3">
          {porEx.map(({ ex, ss }) => (
            <div key={ex.id}>
              <p className="text-[14.5px] font-medium">{ex.nome}</p>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {ss.map((x) => (
                  <span key={x.id} className="rounded-md bg-sunken px-2 py-0.5 text-[14px] num">
                    {ex.tipo === 'maquina' && x.carga_kg != null ? `${kg(x.carga_kg)} × ` : ''}{x.reps}{ex.unidade === 'segundos' ? ' s' : ''}{x.rir != null && <span className="text-faint"> · RIR {x.rir}</span>}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {!porEx.length && <p className="text-[14px] text-muted">{nome === 'Sessão Leve' ? 'Sessão Leve (checklist, sem séries).' : 'Sem séries registradas.'}</p>}
          {s.observacao && <p className="text-[14px] rounded-lg bg-sunken p-2.5"><b>Observação:</b> {s.observacao}</p>}
          <button type="button" onClick={onApagar} className="self-start flex items-center gap-1.5 text-[14px] text-bad h-9"><Trash2 size={15} />Apagar sessão</button>
        </div>
      )}
    </li>
  )
}
