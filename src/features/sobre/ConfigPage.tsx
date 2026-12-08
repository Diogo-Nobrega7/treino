import { useState } from 'react'
import { LogOut, Save } from 'lucide-react'
import { Button, Cabecalho, Campo, Card, CardTitulo, Input, NumberInput, Segmented, toast } from '@/components/ui'
import { salvarConfig, useEstado } from '@/data/store'
import { supabase, modoLocal } from '@/data/supabase'
import { EXERCICIOS } from '@/data/programa'
import type { Configuracoes } from '@/data/tipos'
import { semanaDoPrograma } from '@/lib/calendario'
import { hoje } from '@/lib/datas'

export function ConfigPage() {
  const { config, exercicios } = useEstado()
  const [c, setC] = useState<Configuracoes>(config)
  const [salvando, setSalvando] = useState(false)
  const mudou = JSON.stringify(c) !== JSON.stringify(config)
  // Catálogo vindo do próprio site (sem o seed no banco): avisa quem configura.
  const semSeed = !modoLocal && exercicios === EXERCICIOS

  async function salvar() {
    if (!(c.incremento_placa_kg > 0)) return toast('O incremento da placa precisa ser maior que zero.', 'erro')
    if (!c.data_inicio) return toast('Escolha a data de início.', 'erro')
    setSalvando(true)
    try { await salvarConfig(c); toast('Configurações salvas') } catch (e) { toast((e as Error).message, 'erro') } finally { setSalvando(false) }
  }

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <Cabecalho titulo="Configurações" />
      <Card>
        <CardTitulo titulo="Estação e programa" />
        <div className="flex flex-col gap-5">
          <Campo rotulo="Incremento de cada placa (kg)" dica="Quanto pesa cada placa da sua ME200. A carga sobe ou desce 1 placa por vez, e a primeira semana começa com 1 placa.">
            {(id) => <NumberInput id={id} step="0.5" min="0.5" value={c.incremento_placa_kg} onValor={(v) => setC({ ...c, incremento_placa_kg: v ?? 0 })} className="!h-12 !text-[17px]" />}
          </Campo>
          <Campo rotulo="Meta de treinos de força por semana">
            {(id) => <NumberInput id={id} min="1" max="7" value={c.meta_treinos_semana} onValor={(v) => setC({ ...c, meta_treinos_semana: Math.min(7, Math.max(1, Math.round(v ?? 4))) })} className="!h-12 !text-[17px]" />}
          </Campo>
          <Campo rotulo="Data de início do programa" dica={c.data_inicio ? `Hoje é a semana ${semanaDoPrograma(c.data_inicio, hoje())} do programa.` : undefined}>
            {(id) => <Input id={id} type="date" value={c.data_inicio} max={hoje()} onChange={(e) => setC({ ...c, data_inicio: e.target.value })} className="!h-12 !text-[17px]" />}
          </Campo>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium text-muted">Séries por exercício</span>
            <Segmented rotulo="Séries por exercício" valor={String(c.series_por_exercicio)} onChange={(v) => setC({ ...c, series_por_exercicio: Number(v) })}
              opcoes={[{ valor: '2', rotulo: '2 séries' }, { valor: '3', rotulo: '3 séries' }]} />
            <span className="text-xs text-faint">Semanas 1–3: 2. A partir da 4, o Início sugere 3 quando não houve dor e os treinos foram completos.</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium text-muted">Descanso entre séries</span>
            <Segmented rotulo="Descanso" valor={String(c.descanso_seg)} onChange={(v) => setC({ ...c, descanso_seg: Number(v) })}
              opcoes={[60, 75, 90, 120].map((s) => ({ valor: String(s), rotulo: `${s} s` }))} />
            <span className="text-xs text-faint">O cronômetro avisa aos 60 s (já pode ir) e no fim.</span>
          </div>
        </div>
        <Button className="mt-6 w-full !h-12" icone={<Save size={16} />} disabled={!mudou || salvando} onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar'}</Button>
      </Card>

      {semSeed && (
        <Card className="!border-warn/40">
          <p className="text-[14.5px]">O banco ainda não tem o programa (tabela <code>exercicios</code> vazia). O site está usando a cópia embutida. Rode <code>supabase/seed.sql</code> no SQL Editor (veja <code>docs/PUBLICAR.md</code>).</p>
        </Card>
      )}

      <Card>
        <CardTitulo titulo="Conta" sub={modoLocal ? 'Modo local: os dados ficam só neste navegador.' : 'Seus dados ficam no Supabase; só a sua conta acessa.'} />
        {supabase
          ? <Button variante="secundario" className="!h-12 w-full !text-bad" icone={<LogOut size={16} />} onClick={() => supabase!.auth.signOut()}>Sair</Button>
          : <p className="text-[14px] text-muted">Para guardar online e usar em mais de um aparelho, configure o Supabase (docs/PUBLICAR.md).</p>}
      </Card>
    </div>
  )
}
