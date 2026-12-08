import { AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, Feather, Layers, Play, ShieldAlert, TrendingUp } from 'lucide-react'
import { Badge, Button, Card, CardTitulo, cx, toast } from '@/components/ui'
import { link } from '@/app/routes'
import { salvarConfig, useEstado } from '@/data/store'
import { AVISO_INICIAL, AVISO_PERNAS_TETO } from '@/features/comum'
import { useCalendario } from '@/features/useCalendario'
import { useRascunho } from '@/features/treino/rascunho'
import { dataCurta, dataLonga, somarDias } from '@/lib/datas'

export function InicioPage() {
  const { config, treinos, treinoEx } = useEstado()
  const c = useCalendario()
  const rascunho = useRascunho()
  const meta = config.meta_treinos_semana
  const treinoAndamento = rascunho && treinos.find((t) => t.id === rascunho.treinoId)
  const nPrincipais = (id?: number) => treinoEx.filter((te) => te.treino_id === id && te.bloco === 'principal').length

  return (
    <div className="flex flex-col gap-5">
      {!config.aviso_visto && (
        <Card className="!border-warn/40 !bg-fire-soft">
          <div className="flex gap-3">
            <ShieldAlert size={24} className="shrink-0 text-warn" />
            <div className="flex flex-col gap-3">
              <p className="text-[16px] leading-snug">{AVISO_INICIAL}</p>
              <Button className="self-start" onClick={() => salvarConfig({ aviso_visto: true }).catch((e) => toast(e.message, 'erro'))}>Entendi</Button>
            </div>
          </div>
        </Card>
      )}

      {/* Próximo treino */}
      <section className="hero rounded-2xl p-5 md:p-7 text-white">
        <p className="text-white/70 text-[14px] flex items-center gap-1.5"><CalendarDays size={15} />{dataLonga(c.hoje)} · semana {c.semana} do programa</p>
        {treinoAndamento ? (
          <>
            <h1 className="titulo text-[34px] leading-tight mt-3">{treinoAndamento.nome} em andamento</h1>
            <p className="text-white/75 mt-1">Começou às {new Date(rascunho!.iniciadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. Está tudo guardado.</p>
            <a href={link('treino', 'hoje')} className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-white text-[#0B1020] text-[18px] font-semibold active:scale-[.98] transition">
              <Play size={20} />Continuar treino
            </a>
          </>
        ) : c.situacao.forcaHoje ? (
          <>
            <h1 className="titulo text-[34px] leading-tight mt-3 flex items-center gap-2"><CheckCircle2 className="text-[#4ADE80]" size={32} />Treino de hoje feito</h1>
            <p className="text-white/75 mt-1">Próximo: <b className="text-white">Treino {c.proximo}</b>. Descanse: o músculo cresce no descanso.</p>
            {!c.leveHoje && <a href={link('treino', 'leve')} className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#93C5FD]">Ver a Sessão Leve (opcional)<ArrowRight size={15} /></a>}
          </>
        ) : c.situacao.seriaTerceiroDia ? (
          <>
            <h1 className="titulo text-[30px] leading-tight mt-3">Hoje é dia de descanso ou Sessão Leve</h1>
            <p className="text-white/80 mt-2 text-[15.5px]">Você treinou força nos últimos {c.situacao.seguidosAteOntem} dias. O máximo é 2 dias seguidos: o próximo treino de força (<b className="text-white">{c.proximo}</b>) fica para amanhã.</p>
            <a href={link('treino', 'leve')} className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-white text-[#0B1020] text-[18px] font-semibold active:scale-[.98] transition">
              <Feather size={20} />Fazer a Sessão Leve
            </a>
          </>
        ) : (
          <>
            <p className="rotulo !text-white/60 mt-4">Próximo treino</p>
            <h1 className="titulo text-[44px] leading-none mt-1">Treino {c.proximo}</h1>
            <p className="text-white/75 mt-2">{nPrincipais(c.treinoProximo?.id)} exercícios · {config.series_por_exercicio} séries cada · ~45 min com aquecimento e alongamento</p>
            <a href={link('treino', 'hoje')} className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-white text-[#0B1020] text-[18px] font-semibold active:scale-[.98] transition">
              <Play size={20} />Começar treino
            </a>
          </>
        )}
      </section>

      {/* Semana */}
      <Card>
        <CardTitulo titulo="Esta semana" sub="Segunda a domingo" icone={<CalendarDays />} />
        <div className="flex items-end gap-4">
          <p className="titulo text-[40px] leading-none num">{c.feitosSemana}<span className="text-faint text-[22px]"> de {meta}</span></p>
          <p className="text-muted pb-1">treinos de força</p>
        </div>
        <div className="mt-4 flex gap-2" aria-hidden="true">
          {Array.from({ length: Math.max(meta, c.feitosSemana) }, (_, i) => (
            <span key={i} className={cx('h-3 flex-1 rounded-full', i < c.feitosSemana ? 'bg-ok' : 'bg-sunken ring-1 ring-inset ring-line')} />
          ))}
        </div>
        <p className="text-[14px] text-muted mt-3">Ordem: A → B → A → B. Máximo de 2 dias de força seguidos; nos outros dias, descanso ou Sessão Leve.</p>
      </Card>

      {c.tresSeries.sugerir && (
        <Card className="!border-brand/40">
          <CardTitulo titulo="Hora de passar para 3 séries?" icone={<Layers />} />
          <p className="text-[15px]">{c.tresSeries.motivo} Pela regra do programa, a partir da semana 4 cada exercício pode ter <b>3 séries</b> em vez de 2.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => salvarConfig({ series_por_exercicio: 3 }).then(() => toast('Agora são 3 séries por exercício.')).catch((e) => toast(e.message, 'erro'))}>Sim, 3 séries</Button>
            <a href={link('sobre', 'config')} className="inline-flex h-10 items-center px-3 text-[14px] text-muted">Continuar com 2</a>
          </div>
        </Card>
      )}

      {c.pernasNoTeto && (
        <Card className="!border-ok/40">
          <CardTitulo titulo="Pernas no teto" icone={<TrendingUp />} />
          <p className="text-[15px]">{AVISO_PERNAS_TETO}</p>
        </Card>
      )}

      {c.resumoAnterior && <ResumoAnterior r={c.resumoAnterior} />}

      <a href={link('sobre', 'porque')} className="card p-4 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-soft text-brand"><AlertTriangle size={18} /></span>
        <span className="flex-1"><b className="block">Por que esse treino?</b><span className="text-[14px] text-muted">O método, as fontes e os cuidados com o joelho.</span></span>
        <ArrowRight size={18} className="text-faint" />
      </a>
    </div>
  )
}

function ResumoAnterior({ r }: { r: NonNullable<ReturnType<typeof useCalendario>['resumoAnterior']> }) {
  return (
    <Card>
      <CardTitulo titulo="Resumo da semana passada" sub={`${dataCurta(r.segunda)} a ${dataCurta(somarDias(r.segunda, 6))}`} icone={<TrendingUp />} />
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-sunken p-3"><p className="text-[13px] text-muted">Treinos de força</p><p className="titulo text-2xl num">{r.feitos} <span className="text-faint text-base">/ {r.meta}</span></p></div>
        <div className={cx('rounded-lg p-3', r.comDor ? 'bg-bad-soft' : 'bg-sunken')}><p className="text-[13px] text-muted">Sessões com dor no joelho</p><p className={cx('titulo text-2xl num', r.comDor > 0 && 'text-bad')}>{r.comDor}</p></div>
      </div>
      <div className="mt-4 flex flex-col gap-3 text-[15px]">
        <div>
          <p className="font-semibold mb-1.5">Subiram</p>
          {r.subiram.length ? <div className="flex flex-wrap gap-1.5">{r.subiram.map((n) => <Badge key={n} tom="ok">{n}</Badge>)}</div> : <p className="text-muted text-[14px]">Nenhum exercício subiu de carga ou de repetições.</p>}
        </div>
        <div>
          <p className="font-semibold mb-1.5">Parados</p>
          {r.parados.length ? <div className="flex flex-wrap gap-1.5">{r.parados.map((n) => <Badge key={n}>{n}</Badge>)}</div> : <p className="text-muted text-[14px]">Nenhum.</p>}
          {r.parados.length > 0 && <p className="text-[13.5px] text-faint mt-1.5">Ficar parado algumas semanas é normal. Foque em fazer as repetições com boa execução.</p>}
        </div>
        {r.leves > 0 && <p className="text-muted text-[14px]">+ {r.leves} Sessão Leve.</p>}
      </div>
    </Card>
  )
}
