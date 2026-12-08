import { useMemo } from 'react'
import { useEstado } from '@/data/store'
import { proximoTreino, resumoSemana, semanaDoPrograma, situacaoHoje, sugerirTresSeries, treinosNaSemana, type SessaoCal } from '@/lib/calendario'
import { hoje as hojeIso, inicioSemana, somarDias } from '@/lib/datas'
import { pernasNoTeto } from '@/lib/motor'

/** Tudo o que a tela Início precisa saber sobre a agenda, calculado a partir das sessões salvas. */
export function useCalendario() {
  const { sessoes, series, exercicios, config, programa, progressao, treinos } = useEstado()
  return useMemo(() => {
    const hoje = hojeIso()
    const cal: SessaoCal[] = sessoes.map((s) => ({ id: s.id, codigo: programa.codigoDoTreino[s.treino_id], data: s.data, created_at: s.created_at, dor_joelho: s.dor_joelho, concluida: s.concluida }))
    const proximo = proximoTreino(cal)
    const segundaPassada = somarDias(inicioSemana(hoje), -7)
    return {
      hoje, cal,
      proximo,
      treinoProximo: treinos.find((t) => t.codigo === proximo),
      situacao: situacaoHoje(cal, hoje),
      semana: semanaDoPrograma(config.data_inicio, hoje),
      feitosSemana: treinosNaSemana(cal, hoje),
      leveHoje: cal.some((s) => s.codigo === 'LEVE' && s.data === hoje),
      tresSeries: sugerirTresSeries({ sessoes: cal, hoje, dataInicio: config.data_inicio, seriesAtuais: config.series_por_exercicio }),
      resumoAnterior: cal.some((s) => s.data < inicioSemana(hoje))
        ? resumoSemana({ segunda: segundaPassada, sessoes: cal, series, exercicios, meta: config.meta_treinos_semana })
        : null,
      pernasNoTeto: pernasNoTeto(programa, progressao),
    }
  }, [sessoes, series, exercicios, config, programa, progressao, treinos])
}
