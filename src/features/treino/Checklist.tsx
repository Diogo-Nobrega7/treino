import { useState } from 'react'
import { Check, Info } from 'lucide-react'
import { Modal, cx } from '@/components/ui'
import type { Exercicio, TreinoExercicio } from '@/data/tipos'
import { DetalheExercicio } from '@/features/comum'

export interface ItemLista { te: TreinoExercicio; ex: Exercicio }

/** Lista de marcar (aquecimento, alongamento, Sessão Leve): foto pequena, nome, tempo e botão de detalhes. */
export function Checklist({ itens, marcados, onMarcar, texto }: {
  itens: ItemLista[]
  marcados: boolean[]
  onMarcar: (i: number, v: boolean) => void
  /** Texto da prescrição de cada item (padrão: te.prescricao). */
  texto?: (it: ItemLista) => string | null
}) {
  const [aberto, setAberto] = useState<Exercicio | null>(null)
  return (
    <>
      <ul className="flex flex-col gap-2">
        {itens.map((it, i) => {
          const feito = !!marcados[i]
          return (
            <li key={it.te.id} className={cx('flex items-center gap-3 rounded-xl border p-2 pr-2.5 transition-colors', feito ? 'border-ok/40 bg-ok-soft' : 'border-line bg-surface')}>
              <button type="button" onClick={() => onMarcar(i, !feito)} aria-pressed={feito} className="flex flex-1 items-center gap-3 text-left min-w-0">
                <img src={it.ex.gif_url ?? ''} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover bg-[#eef1f7]" />
                <span className="min-w-0 flex-1">
                  <span className={cx('block font-semibold text-[15.5px] leading-tight', feito && 'line-through decoration-2 text-muted')}>{it.ex.nome}</span>
                  <span className="block text-[14px] text-muted mt-0.5">{texto ? texto(it) : it.te.prescricao}</span>
                </span>
                <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full border-2', feito ? 'bg-ok border-ok text-white' : 'border-line-strong text-transparent')}><Check size={20} strokeWidth={3} /></span>
              </button>
              <button type="button" onClick={() => setAberto(it.ex)} aria-label={`Como fazer: ${it.ex.nome}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-sunken"><Info size={19} /></button>
            </li>
          )
        })}
      </ul>
      <Modal aberto={!!aberto} titulo={aberto?.nome ?? ''} onFechar={() => setAberto(null)}>
        {aberto && <DetalheExercicio ex={aberto} historico={false} />}
      </Modal>
    </>
  )
}
