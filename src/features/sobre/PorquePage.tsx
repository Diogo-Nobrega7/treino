import { BookOpen, Repeat, ShieldAlert, TrendingUp } from 'lucide-react'
import { Cabecalho, Card, CardTitulo } from '@/components/ui'
import { AVISO_DOR, AVISO_INICIAL } from '@/features/comum'

export function PorquePage() {
  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <Cabecalho titulo="Por que esse treino" sub="O método em poucas linhas, as fontes e os cuidados." />

      <Card className="!border-warn/40 !bg-fire-soft">
        <CardTitulo titulo="Antes de tudo" icone={<ShieldAlert />} />
        <p className="text-[16px] leading-relaxed">{AVISO_INICIAL}</p>
        <p className="text-[16px] leading-relaxed mt-3"><b>Em todo exercício:</b> {AVISO_DOR}</p>
      </Card>

      <Card>
        <CardTitulo titulo="Corpo inteiro A/B, 4 vezes por semana" icone={<Repeat />} />
        <ul className="flex flex-col gap-3 text-[15.5px] leading-relaxed">
          <li><b>Cada treino trabalha o corpo todo</b>; o A e o B só trocam os exercícios. Assim cada músculo é treinado umas 4 vezes por semana.</li>
          <li><b>Treinar cada músculo 2 vezes ou mais por semana</b> deu mais ganho de massa muscular do que 1 vez, numa meta-análise que juntou vários estudos (Schoenfeld e colegas, 2016, <i>Sports Medicine</i>).</li>
          <li><b>Corpo inteiro e treino dividido dão resultados parecidos</b> quando o volume da semana é o mesmo (Evangelista e colegas, 2021, revista <i>einstein</i>, com iniciantes; e um estudo com mulheres não treinadas na <i>BMC Sports Science, Medicine and Rehabilitation</i>, 2022). Para quem é iniciante e tem a agenda irregular, corpo inteiro é melhor: se faltar um dia, nenhum músculo fica sem treino.</li>
          <li><b>Musculação é segura para adolescentes</b> quando é bem planejada e supervisionada, segundo as diretrizes do ACSM, da NSCA e da Academia Americana de Pediatria (AAP). As lesões vêm de carga demais ou técnica ruim, e é exatamente isso que este site tenta evitar.</li>
          <li><b>Não é preso a dia da semana:</b> a sequência é A → B → A → B, com no máximo 2 dias de força seguidos. Nos outros dias, descanso ou Sessão Leve.</li>
        </ul>
      </Card>

      <Card>
        <CardTitulo titulo="Como a carga sobe (progressão dupla)" icone={<TrendingUp />} />
        <ul className="flex flex-col gap-3 text-[15.5px] leading-relaxed">
          <li><b>Faixa de 12 a 15 repetições</b> nos exercícios da estação. Primeiro você sobe as repetições; quando fizer 15 em todas as séries com folga, sobe 1 placa e volta para 12.</li>
          <li><b>RIR</b> = “repetições na reserva”: quantas você ainda conseguiria fazer no fim da série. O ideal é terminar com <b>~3 sobrando</b> (RIR 3). Ir até a falha (RIR 0) não é necessário e aumenta o risco de perder a técnica.</li>
          <li>Se ficar abaixo de 12 reps em 3 treinos seguidos, a carga desce 1 placa.</li>
          <li><b>Perna e abdômen sem carga:</b> sobem repetições (ou segundos, na prancha) até um teto. Se marcar dor no joelho, os exercícios de perna não sobem; dor em 2 treinos seguidos faz voltar um passo e pede avaliação.</li>
          <li><b>Semanas 1–3:</b> 2 séries por exercício. A partir da semana 4, se não houve dor e os treinos foram completos, o site sugere 3 séries (você confirma).</li>
          <li>Descanso de 60 a 90 segundos entre as séries (o cronômetro avisa).</li>
        </ul>
      </Card>

      <Card>
        <CardTitulo titulo="Fontes e créditos" icone={<BookOpen />} />
        <ul className="flex flex-col gap-2 text-[14.5px] text-muted leading-relaxed">
          <li>Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. <i>Sports Medicine</i>, 2016.</li>
          <li>Evangelista AL e colegas. Split or full-body workout routine: which is best to increase muscle strength and hypertrophy? <i>einstein (São Paulo)</i>, 2021.</li>
          <li>Estudo com mulheres não treinadas (corpo inteiro × divisão), <i>BMC Sports Science, Medicine and Rehabilitation</i>, 2022.</li>
          <li>Diretrizes de treino de força para crianças e adolescentes: ACSM, NSCA e AAP.</li>
          <li>Fotos animadas dos exercícios: <a className="text-brand underline" href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer">free-exercise-db</a> (domínio público, licença Unlicense). Bonequinhos animados (elevação de perna, abdução, panturrilha, marcha e rotação de tronco): feitos para este site.</li>
        </ul>
        <p className="text-[13.5px] text-faint mt-4">Este site organiza o treino e registra a evolução. Ele não substitui a orientação de um profissional de educação física, médico ou fisioterapeuta.</p>
      </Card>
    </div>
  )
}
