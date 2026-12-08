import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Cabecalho, Vazio } from '@/components/ui'
import { link } from '@/app/routes'
import { useEstado } from '@/data/store'
import type { Exercicio } from '@/data/tipos'
import { DetalheExercicio, rotuloTipo, textoPrescricao, useRecomendacao } from '@/features/comum'

/** Lista de todos os exercícios; #/exercicios/<slug> abre o detalhe. */
export function ExerciciosPage({ aba }: { aba: string }) {
  const { exercicios, treinoEx, treinos } = useEstado()
  if (aba) {
    const ex = exercicios.find((e) => e.slug === aba)
    return (
      <div className="flex flex-col gap-4 max-w-2xl">
        <a href={link('exercicios')} className="inline-flex items-center gap-1.5 text-[14.5px] text-muted"><ArrowLeft size={16} />Todos os exercícios</a>
        {ex ? <DetalheExercicio ex={ex} /> : <Vazio titulo="Exercício não encontrado" />}
      </div>
    )
  }
  // Só o que está em algum treino (exercícios que a estação não faz continuam no banco, para o histórico, mas somem da lista).
  const usados = new Set(treinoEx.map((te) => te.exercicio_id))
  const emQue = (id: number) => [...new Set(treinoEx.filter((te) => te.exercicio_id === id).map((te) => treinos.find((t) => t.id === te.treino_id)?.codigo))].filter(Boolean).join(' · ')
  const grupos: { titulo: string; tipo: Exercicio['tipo'] }[] = [
    { titulo: 'Na estação (máquina)', tipo: 'maquina' }, { titulo: 'Peso do corpo', tipo: 'peso_corporal' },
    { titulo: 'Aquecimento', tipo: 'aquecimento' }, { titulo: 'Alongamentos', tipo: 'alongamento' },
  ]
  return (
    <div className="flex flex-col gap-6">
      <Cabecalho titulo="Exercícios" sub="Toque em um exercício para ver a animação, o passo a passo, os erros comuns e o seu histórico." />
      {grupos.map((g) => (
        <section key={g.tipo}>
          <h2 className="rotulo mb-2">{g.titulo}</h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {exercicios.filter((e) => e.tipo === g.tipo && usados.has(e.id)).map((e) => <ItemExercicio key={e.id} ex={e} treinos={emQue(e.id)} />)}
          </ul>
        </section>
      ))}
      <p className="text-[13px] text-faint">Extensor e flexor de perna e agachamento ficam de fora até a avaliação do joelho.</p>
    </div>
  )
}

function ItemExercicio({ ex, treinos }: { ex: Exercicio; treinos: string }) {
  const r = useRecomendacao(ex)
  return (
    <li>
      <a href={link('exercicios', ex.slug)} className="card p-2 pr-3 flex items-center gap-3">
        <img src={ex.gif_url ?? ''} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-lg object-cover bg-[#eef1f7]" />
        <span className="flex-1 min-w-0">
          <span className="block font-semibold leading-tight">{ex.nome}</span>
          <span className="block text-[13.5px] text-muted">{r ? textoPrescricao(ex, r) : rotuloTipo(ex.tipo)}{treinos && <span className="text-faint"> · {treinos === 'LEVE' ? 'Leve' : `Treino ${treinos.replace('LEVE', 'Leve')}`}</span>}</span>
        </span>
        <ChevronRight size={18} className="text-faint" />
      </a>
    </li>
  )
}
