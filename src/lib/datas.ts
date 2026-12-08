/** Datas no formato AAAA-MM-DD, sempre no fuso do aparelho (o treino é "de hoje" para quem está treinando). */

export const paraIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const hoje = () => paraIso(new Date())

export function deIso(s: string): Date {
  const [a, m, d] = s.split('-').map(Number)
  return new Date(a, m - 1, d, 12) // meio-dia: evita pular dia no horário de verão
}

export const somarDias = (s: string, n: number) => {
  const d = deIso(s)
  d.setDate(d.getDate() + n)
  return paraIso(d)
}

export const diasEntre = (de: string, ate: string) => Math.round((deIso(ate).getTime() - deIso(de).getTime()) / 86_400_000)

/** Segunda-feira da semana da data. */
export function inicioSemana(s: string) {
  const dia = deIso(s).getDay() // 0 = domingo
  return somarDias(s, dia === 0 ? -6 : 1 - dia)
}

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const diaSemana = (s: string) => SEMANA[deIso(s).getDay()]
export const dataCurta = (s: string) => { const [, m, d] = s.split('-'); return `${d}/${m}` }
export const dataLonga = (s: string) => `${diaSemana(s)}, ${dataCurta(s)}`
