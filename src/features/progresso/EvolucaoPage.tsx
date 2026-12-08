import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, CalendarDays, Dumbbell, HeartPulse } from 'lucide-react'
import { Cabecalho, Card, CardTitulo, DicaGrafico, Kpi, Select, Vazio, eixo, grade } from '@/components/ui'
import { useEstado } from '@/data/store'
import { kg } from '@/features/comum'
import { useCalendario } from '@/features/useCalendario'
import { dataCurta, inicioSemana, somarDias } from '@/lib/datas'
import { ehForca } from '@/lib/calendario'

const COR = { brand: '#5482FF', ok: '#34D399', leve: '#38BDF8', bad: '#F87171' }

export function EvolucaoPage() {
  const { exercicios, series, config } = useEstado()
  const c = useCalendario()
  const comDados = exercicios.filter((e) => (e.tipo === 'maquina' || e.tipo === 'peso_corporal') && series.some((s) => s.exercicio_id === e.id))
  const [exId, setExId] = useState<number | null>(null)
  const ex = comDados.find((e) => e.id === exId) ?? comDados[0]

  const pontos = useMemo(() => {
    if (!ex) return []
    const porSessao = new Map<string, { carga: number; reps: number }>()
    for (const s of series) {
      if (s.exercicio_id !== ex.id || s.reps == null) continue
      const atual = porSessao.get(s.sessao_id)
      const carga = s.carga_kg ?? 0
      if (!atual || carga > atual.carga || (carga === atual.carga && s.reps > atual.reps)) porSessao.set(s.sessao_id, { carga, reps: s.reps })
    }
    return c.cal.filter((s) => porSessao.has(s.id)).sort((a, b) => a.data.localeCompare(b.data) || a.created_at.localeCompare(b.created_at))
      .map((s) => ({ data: s.data, ...porSessao.get(s.id)! }))
  }, [ex, series, c.cal])

  const semanas = useMemo(() => {
    const atual = inicioSemana(c.hoje)
    return Array.from({ length: 12 }, (_, i) => {
      const seg = somarDias(atual, -7 * (11 - i)), dom = somarDias(seg, 6)
      const da = c.cal.filter((s) => s.data >= seg && s.data <= dom)
      return { semana: seg, forca: da.filter((s) => ehForca(s.codigo)).length, leve: da.filter((s) => s.codigo === 'LEVE').length, dor: da.filter((s) => s.dor_joelho).length }
    }).filter((s, i, arr) => s.forca || s.leve || arr.slice(0, i).some((x) => x.forca || x.leve) || i === arr.length - 1)
  }, [c.cal, c.hoje])

  const totalForca = c.cal.filter((s) => ehForca(s.codigo)).length
  const totalDor = c.cal.filter((s) => s.dor_joelho).length

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Evolução" sub="Carga e repetições ao longo do tempo, treinos por semana e dias com dor no joelho." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi rotulo="Treinos de força" valor={totalForca} icone={<Dumbbell />} />
        <Kpi rotulo="Semana do programa" valor={c.semana} icone={<CalendarDays />} />
        <Kpi rotulo="Esta semana" valor={`${c.feitosSemana}/${config.meta_treinos_semana}`} icone={<Activity />} tom="ok" />
        <Kpi rotulo="Sessões com dor" valor={totalDor} icone={<HeartPulse />} tom={totalDor ? 'bad' : 'brand'} />
      </div>

      <Card>
        <CardTitulo titulo="Por exercício" sub={ex?.tipo === 'maquina' ? 'Maior carga de cada treino' : 'Melhor série de cada treino'} />
        {!ex ? <Vazio titulo="Ainda sem dados" texto="Depois do primeiro treino salvo, o gráfico aparece aqui." /> : (
          <>
            <Select aria-label="Exercício" value={ex.id} onChange={(e) => setExId(Number(e.target.value))} className="!h-12 !text-[16px] mb-4">
              {comDados.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
            </Select>
            <div className="h-64">
              <ResponsiveContainer>
                <LineChart data={pontos} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid {...grade} />
                  <XAxis dataKey="data" {...eixo} tickFormatter={dataCurta} minTickGap={16} />
                  <YAxis {...eixo} allowDecimals={false} domain={[0, 'auto']} />
                  <Tooltip content={<DicaGrafico titulo={(l) => dataCurta(String(l))}
                    formato={(v) => (ex.tipo === 'maquina' ? kg(v) : `${v}${ex.unidade === 'segundos' ? ' s' : ' reps'}`)} />} />
                  {ex.tipo === 'maquina'
                    ? <Line type="monotone" dataKey="carga" name="Carga" stroke={COR.brand} strokeWidth={3} dot={{ r: 4 }} />
                    : <Line type="monotone" dataKey="reps" name={ex.unidade === 'segundos' ? 'Segundos' : 'Repetições'} stroke={COR.ok} strokeWidth={3} dot={{ r: 4 }} />}
                </LineChart>
              </ResponsiveContainer>
            </div>
            {ex.tipo === 'maquina' && pontos.length > 0 && (
              <p className="text-[14px] text-muted mt-2">Última: <b className="text-ink num">{kg(pontos[pontos.length - 1].carga)} × {pontos[pontos.length - 1].reps}</b> · Primeira: <span className="num">{kg(pontos[0].carga)} × {pontos[0].reps}</span></p>
            )}
          </>
        )}
      </Card>

      <Card>
        <CardTitulo titulo="Treinos por semana" sub={`Meta: ${config.meta_treinos_semana} de força`} />
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={semanas} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid {...grade} />
              <XAxis dataKey="semana" {...eixo} tickFormatter={dataCurta} />
              <YAxis {...eixo} allowDecimals={false} />
              <Tooltip cursor={{ fill: 'rgb(var(--sunken))' }} content={<DicaGrafico titulo={(l) => `Semana de ${dataCurta(String(l))}`} />} />
              <ReferenceLine y={config.meta_treinos_semana} stroke={COR.ok} strokeDasharray="4 4" />
              <Bar dataKey="forca" name="Força" stackId="a" fill={COR.brand} radius={[0, 0, 0, 0]} />
              <Bar dataKey="leve" name="Leve" stackId="a" fill={COR.leve} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardTitulo titulo="Sessões com dor no joelho" sub="Por semana. Dor em 2 treinos seguidos: procure avaliação." />
        {totalDor === 0 ? <p className="text-muted text-[15px]">Nenhuma sessão com dor registrada.</p> : (
          <div className="h-44">
            <ResponsiveContainer>
              <BarChart data={semanas} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid {...grade} />
                <XAxis dataKey="semana" {...eixo} tickFormatter={dataCurta} />
                <YAxis {...eixo} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgb(var(--sunken))' }} content={<DicaGrafico titulo={(l) => `Semana de ${dataCurta(String(l))}`} />} />
                <Bar dataKey="dor" name="Com dor" fill={COR.bad} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}
