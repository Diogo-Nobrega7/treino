/** Programa de treino: catálogo de exercícios + treinos A, B e Sessão Leve.
 *  É a fonte do `supabase/seed.sql` (npm run seed) e o que o app usa no modo local.
 *  Com Supabase, o app lê as tabelas exercicios / treinos / treino_exercicios
 *  (então dá para corrigir um texto pelo painel do Supabase sem publicar o site). */
import type { Exercicio, Treino, TreinoExercicio } from './tipos'

type Ex = Omit<Exercicio, 'id' | 'gif_url' | 'video_url'> & { gif?: boolean }

const AVISO_ESTACAO = 'Ajuste o banco para que a pegada fique na altura do meio do peito.'

/* Ordem importa: o id de cada exercício é a posição na lista (1, 2, 3…), e o seed usa esses ids. */
const LISTA: Ex[] = [
  // --------------------------------------------------------------- máquina (estação ME200)
  {
    slug: 'supino', nome: 'Supino (estação)', nome_en: 'Machine chest press', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Peito (peitoral maior)'], musculos_secundarios: ['Tríceps', 'Ombro (parte da frente)'],
    passo_a_passo: [
      'Sente com as costas inteiras encostadas no encosto e os pés firmes no chão.',
      'Segure as pegadas com as mãos na altura do meio do peito, cotovelos um pouco abaixo da linha dos ombros.',
      'Empurre para a frente até os braços ficarem quase retos (sem travar o cotovelo).',
      'Volte devagar, em uns 2 segundos, até sentir um leve alongamento no peito.',
    ],
    erros_comuns: ['Tirar as costas do encosto para empurrar.', 'Travar o cotovelo no fim do movimento.', 'Deixar o peso “cair” na volta.', 'Subir os ombros em direção às orelhas.'],
    respiracao: 'Solte o ar ao empurrar; puxe o ar ao voltar.',
    dica_estacao: AVISO_ESTACAO, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'puxador-alto', nome: 'Puxador alto (puxada pela frente)', nome_en: 'Lat pulldown', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Costas (latíssimo do dorso)'], musculos_secundarios: ['Bíceps', 'Parte de trás do ombro', 'Meio das costas'],
    passo_a_passo: [
      'Sente de frente para a estação, com as coxas presas sob o apoio (se houver).',
      'Segure a barra um pouco mais aberta que os ombros, palmas para a frente.',
      'Incline o tronco só um pouquinho para trás e puxe a barra até a altura do queixo/parte de cima do peito.',
      'Pense em levar os cotovelos para baixo e para trás, “guardando” as escápulas.',
      'Volte devagar até os braços ficarem esticados lá em cima.',
    ],
    erros_comuns: ['Puxar a barra por trás da nuca.', 'Jogar o corpo para trás para conseguir puxar.', 'Puxar só com os braços, sem descer os ombros.', 'Soltar a barra rápido na volta.'],
    respiracao: 'Solte o ar ao puxar; puxe o ar ao subir a barra.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'desenvolvimento', nome: 'Desenvolvimento de ombro (estação)', nome_en: 'Machine shoulder press', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Ombros (deltoide)'], musculos_secundarios: ['Tríceps', 'Trapézio'],
    passo_a_passo: [
      'Sente com as costas apoiadas e os pés no chão.',
      'Segure as pegadas na altura dos ombros, cotovelos apontando para baixo e um pouco para a frente.',
      'Empurre para cima até os braços ficarem quase retos.',
      'Desça devagar até as mãos voltarem à altura dos ombros.',
    ],
    erros_comuns: ['Arquear a lombar (afastar as costas do encosto).', 'Travar os cotovelos lá em cima.', 'Descer as mãos muito abaixo dos ombros.'],
    respiracao: 'Solte o ar ao empurrar para cima; puxe o ar ao descer.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'rosca-direta', nome: 'Rosca direta (polia baixa)', nome_en: 'Cable biceps curl', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Bíceps'], musculos_secundarios: ['Antebraço'],
    passo_a_passo: [
      'Fique de pé de frente para a polia baixa, pés na largura do quadril, joelhos soltos.',
      'Segure a barra com as palmas para cima, braços esticados ao lado do corpo.',
      'Dobre os cotovelos e suba a barra até perto do peito, sem mexer os cotovelos de lugar.',
      'Desça devagar até os braços ficarem esticados de novo.',
    ],
    erros_comuns: ['Balançar o corpo para subir o peso.', 'Levar os cotovelos para a frente.', 'Descer rápido, sem controlar.'],
    respiracao: 'Solte o ar ao subir; puxe o ar ao descer.',
    dica_estacao: 'Fique perto da polia, para o cabo subir quase reto.', unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'triceps-polia', nome: 'Extensor de tríceps (polia alta)', nome_en: 'Triceps pushdown', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Tríceps'], musculos_secundarios: ['Antebraço'],
    passo_a_passo: [
      'Fique de pé de frente para a polia alta, tronco levemente inclinado para a frente.',
      'Segure a barra com as palmas para baixo, cotovelos colados ao lado do corpo.',
      'Empurre a barra para baixo até os braços ficarem retos.',
      'Volte devagar até os antebraços ficarem mais ou menos paralelos ao chão, sem mexer os cotovelos.',
    ],
    erros_comuns: ['Abrir os cotovelos para os lados.', 'Usar o peso do corpo para empurrar.', 'Deixar a barra subir rápido demais.'],
    respiracao: 'Solte o ar ao empurrar para baixo; puxe o ar ao voltar.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'peck-deck', nome: 'Peck deck (voador)', nome_en: 'Pec deck / Machine fly', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Peito (peitoral maior)'], musculos_secundarios: ['Ombro (parte da frente)'],
    passo_a_passo: [
      'Sente com as costas encostadas, pés no chão.',
      'Apoie os antebraços (ou segure as pegadas) com os cotovelos na altura do peito, levemente dobrados.',
      'Feche os braços à sua frente como num “abraço”, até as pegadas quase se encostarem.',
      'Abra devagar até sentir o peito alongar, sem passar da linha do corpo.',
    ],
    erros_comuns: ['Abrir demais na volta (força o ombro).', 'Tirar as costas do encosto.', 'Fazer o movimento rápido, com tranco.'],
    respiracao: 'Solte o ar ao fechar; puxe o ar ao abrir.',
    dica_estacao: AVISO_ESTACAO, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'remada-baixa', nome: 'Remada baixa (polia baixa)', nome_en: 'Seated cable row', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Costas (meio das costas e latíssimo)'], musculos_secundarios: ['Bíceps', 'Parte de trás do ombro'],
    passo_a_passo: [
      'Sente de frente para a polia baixa, pés apoiados, joelhos levemente dobrados.',
      'Segure a pegada com os braços esticados e o tronco reto (sem curvar as costas).',
      'Puxe a pegada até a barriga, levando os cotovelos para trás e juntando as escápulas.',
      'Volte devagar até os braços esticarem, mantendo o tronco parado.',
    ],
    erros_comuns: ['Balançar o tronco para a frente e para trás.', 'Curvar as costas (corcunda).', 'Subir os ombros ao puxar.'],
    respiracao: 'Solte o ar ao puxar; puxe o ar ao voltar.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'pullover', nome: 'Pullover (estação)', nome_en: 'Straight-arm pulldown / Pullover', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Costas (latíssimo do dorso)'], musculos_secundarios: ['Peito', 'Tríceps (cabeça longa)', 'Abdômen'],
    passo_a_passo: [
      'De pé de frente para a polia alta, segure a barra com as mãos na largura dos ombros.',
      'Dê um passo para trás e incline o tronco um pouco para a frente, braços quase retos lá em cima.',
      'Com os braços quase retos, desça a barra em arco até encostar perto das coxas.',
      'Volte devagar, em arco, até a altura da cabeça.',
    ],
    erros_comuns: ['Dobrar os cotovelos (vira um tríceps).', 'Mexer o tronco para ajudar.', 'Subir a barra rápido.'],
    respiracao: 'Solte o ar ao descer a barra; puxe o ar ao subir.',
    dica_estacao: 'Se a sua estação tem um braço próprio de pullover, o movimento é o mesmo: braços quase retos, em arco, de cima da cabeça até a frente do corpo.',
    unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'encolhimento', nome: 'Elevação de ombros (encolhimento)', nome_en: 'Cable shrug', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Trapézio (parte de cima)'], musculos_secundarios: ['Antebraço (pegada)'],
    passo_a_passo: [
      'De pé de frente para a polia baixa, segure a barra com os braços esticados.',
      'Fique com a coluna reta e os joelhos soltos.',
      'Suba os ombros em direção às orelhas, sem dobrar os cotovelos.',
      'Segure 1 segundo lá em cima e desça devagar.',
    ],
    erros_comuns: ['Girar os ombros em círculo.', 'Dobrar os braços para puxar.', 'Projetar a cabeça para a frente.'],
    respiracao: 'Solte o ar ao subir os ombros; puxe o ar ao descer.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  {
    slug: 'rosca-inversa', nome: 'Rosca inversa (polia baixa)', nome_en: 'Reverse cable curl', tipo: 'maquina', grupo: 'superior',
    musculos_principais: ['Antebraço (braquiorradial)', 'Bíceps'], musculos_secundarios: ['Braquial'],
    passo_a_passo: [
      'De pé de frente para a polia baixa, segure a barra com as palmas para baixo.',
      'Cotovelos colados ao lado do corpo, punhos retos.',
      'Dobre os cotovelos e suba a barra até perto do peito.',
      'Desça devagar até esticar os braços.',
    ],
    erros_comuns: ['Dobrar os punhos.', 'Balançar o corpo.', 'Usar carga alta demais (este exercício usa menos peso que a rosca direta).'],
    respiracao: 'Solte o ar ao subir; puxe o ar ao descer.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: null, registra_carga: true,
  },
  // --------------------------------------------------------------- peso corporal
  {
    slug: 'ponte-gluteo', nome: 'Ponte de glúteo (chão)', nome_en: 'Glute bridge', tipo: 'peso_corporal', grupo: 'inferior',
    musculos_principais: ['Glúteos'], musculos_secundarios: ['Posterior de coxa', 'Lombar', 'Abdômen'],
    passo_a_passo: [
      'Deite de barriga para cima, joelhos dobrados, pés apoiados no chão na largura do quadril.',
      'Braços ao lado do corpo, palmas para baixo.',
      'Aperte os glúteos e suba o quadril até o corpo formar uma linha reta dos ombros aos joelhos.',
      'Segure 1–2 segundos lá em cima.',
      'Desça devagar até quase encostar o quadril no chão.',
    ],
    erros_comuns: ['Subir demais e arquear a lombar.', 'Deixar os joelhos abrirem ou fecharem.', 'Empurrar com a ponta dos pés (empurre com os calcanhares).'],
    respiracao: 'Solte o ar ao subir; puxe o ar ao descer.',
    dica_estacao: null, unidade: 'reps', por_lado: false, passo_progressao: 2, registra_carga: false,
  },
  {
    slug: 'elevacao-perna', nome: 'Elevação de perna estendida, deitado', nome_en: 'Straight leg raise', tipo: 'peso_corporal', grupo: 'inferior',
    musculos_principais: ['Quadríceps (frente da coxa)'], musculos_secundarios: ['Flexores do quadril', 'Abdômen'],
    passo_a_passo: [
      'Deite de barriga para cima. Dobre um joelho e apoie esse pé no chão.',
      'A outra perna fica esticada, com o joelho bem reto e a ponta do pé apontando para cima.',
      'Contraia a coxa da perna esticada e suba a perna até a altura do outro joelho.',
      'Desça devagar, sem deixar bater no chão. Faça todas as repetições e troque de perna.',
    ],
    erros_comuns: ['Dobrar o joelho da perna que sobe.', 'Arquear a lombar (mantenha as costas apoiadas).', 'Subir com impulso.'],
    respiracao: 'Solte o ar ao subir a perna; puxe o ar ao descer.',
    dica_estacao: 'Este exercício fortalece a coxa sem dobrar o joelho com carga.', unidade: 'reps', por_lado: true, passo_progressao: 2, registra_carga: false,
  },
  {
    slug: 'abducao-quadril', nome: 'Abdução de quadril, deitado de lado', nome_en: 'Side-lying hip abduction', tipo: 'peso_corporal', grupo: 'inferior',
    musculos_principais: ['Glúteo médio (lateral do quadril)'], musculos_secundarios: ['Tensor da fáscia lata'],
    passo_a_passo: [
      'Deite de lado, com o corpo em linha reta. A perna de baixo pode ficar um pouco dobrada para dar equilíbrio.',
      'Apoie a cabeça no braço de baixo e a mão de cima no chão à sua frente.',
      'Com a perna de cima esticada e a ponta do pé apontando para a frente, suba a perna até um palmo e meio.',
      'Desça devagar. Faça todas as repetições e troque de lado.',
    ],
    erros_comuns: ['Girar o pé para cima (o dedão deve apontar para a frente).', 'Levar a perna para a frente do corpo.', 'Rolar o quadril para trás.'],
    respiracao: 'Solte o ar ao subir a perna; puxe o ar ao descer.',
    dica_estacao: null, unidade: 'reps', por_lado: true, passo_progressao: 2, registra_carga: false,
  },
  {
    slug: 'panturrilha', nome: 'Elevação na ponta dos pés', nome_en: 'Standing calf raise', tipo: 'peso_corporal', grupo: 'inferior',
    musculos_principais: ['Panturrilha'], musculos_secundarios: ['Músculos do pé e tornozelo'],
    passo_a_passo: [
      'Fique de pé, pés na largura do quadril, segurando na estação para se equilibrar.',
      'Suba na ponta dos pés o mais alto que conseguir.',
      'Segure 1 segundo lá em cima.',
      'Desça devagar até o calcanhar encostar no chão.',
    ],
    erros_comuns: ['Fazer rápido, quicando.', 'Dobrar os joelhos para ajudar.', 'Deixar o tornozelo virar para fora.'],
    respiracao: 'Solte o ar ao subir; puxe o ar ao descer.',
    dica_estacao: 'Sem carga: só o peso do corpo. A estação serve apenas para segurar e não cair.', unidade: 'reps', por_lado: false, passo_progressao: 2, registra_carga: false,
  },
  {
    slug: 'abdominal-crunch', nome: 'Abdominal crunch (estação)', nome_en: 'Ab crunch', tipo: 'peso_corporal', grupo: 'core',
    musculos_principais: ['Abdômen (reto abdominal)'], musculos_secundarios: ['Oblíquos'],
    passo_a_passo: [
      'Posicione-se no acessório de abdominal da estação (ou deitado no chão, joelhos dobrados).',
      'Mantenha o queixo afastado do peito, como se segurasse uma laranja.',
      'Enrole o tronco, aproximando as costelas do quadril.',
      'Volte devagar, sem relaxar totalmente.',
    ],
    erros_comuns: ['Puxar a cabeça com as mãos.', 'Subir com impulso.', 'Prender a respiração.'],
    respiracao: 'Solte o ar ao enrolar; puxe o ar ao voltar.',
    dica_estacao: 'Se usar a estação, deixe a menor placa e não aumente: este exercício progride só por repetições.',
    unidade: 'reps', por_lado: false, passo_progressao: 2, registra_carga: true,
  },
  {
    slug: 'prancha', nome: 'Prancha', nome_en: 'Plank', tipo: 'peso_corporal', grupo: 'core',
    musculos_principais: ['Abdômen (todo o “core”)'], musculos_secundarios: ['Ombros', 'Glúteos', 'Lombar'],
    passo_a_passo: [
      'Apoie os antebraços no chão, cotovelos embaixo dos ombros.',
      'Estique as pernas para trás, apoiando a ponta dos pés (ou os joelhos, se ficar difícil).',
      'Deixe o corpo em linha reta da cabeça aos pés: aperte a barriga e os glúteos.',
      'Segure o tempo combinado respirando normalmente.',
    ],
    erros_comuns: ['Deixar o quadril cair (dói a lombar).', 'Subir demais o quadril.', 'Olhar para a frente (olhe para o chão).'],
    respiracao: 'Respire normalmente, sem prender o ar.',
    dica_estacao: null, unidade: 'segundos', por_lado: false, passo_progressao: 5, registra_carga: false,
  },
  // --------------------------------------------------------------- aquecimento
  {
    slug: 'marcha', nome: 'Marcha no lugar', nome_en: 'Marching in place', tipo: 'aquecimento', grupo: 'inferior',
    musculos_principais: ['Corpo todo (aquecimento)'], musculos_secundarios: [],
    passo_a_passo: ['De pé, suba um joelho de cada vez até uma altura confortável.', 'Balance os braços junto, como numa caminhada.', 'Mantenha um ritmo leve: dá para conversar enquanto faz.'],
    erros_comuns: ['Bater forte o pé no chão.', 'Subir o joelho mais alto do que é confortável.'],
    respiracao: 'Respire normalmente.', dica_estacao: null, unidade: 'segundos', por_lado: false, passo_progressao: null, registra_carga: false,
  },
  {
    slug: 'circulos-braco', nome: 'Círculos de braço', nome_en: 'Arm circles', tipo: 'aquecimento', grupo: 'superior',
    musculos_principais: ['Ombros (aquecimento)'], musculos_secundarios: [],
    passo_a_passo: ['Abra os braços para os lados, na altura dos ombros.', 'Faça círculos pequenos para a frente e vá aumentando.', 'Depois repita para trás.'],
    erros_comuns: ['Subir os ombros até as orelhas.', 'Fazer círculos grandes e rápidos logo no começo.'],
    respiracao: 'Respire normalmente.', dica_estacao: null, unidade: 'segundos', por_lado: false, passo_progressao: null, registra_carga: false,
  },
  {
    slug: 'rotacao-ombro', nome: 'Rotação de ombro', nome_en: 'Shoulder rolls', tipo: 'aquecimento', grupo: 'superior',
    musculos_principais: ['Ombros e trapézio (aquecimento)'], musculos_secundarios: [],
    passo_a_passo: ['Braços soltos ao lado do corpo.', 'Gire os ombros para cima, para trás e para baixo, devagar.', 'Depois inverta o sentido.'],
    erros_comuns: ['Fazer rápido demais.'],
    respiracao: 'Respire normalmente.', dica_estacao: null, unidade: 'segundos', por_lado: false, passo_progressao: null, registra_carga: false,
  },
  {
    slug: 'rotacao-tronco', nome: 'Rotação de tronco', nome_en: 'Torso rotation', tipo: 'aquecimento', grupo: 'core',
    musculos_principais: ['Tronco (aquecimento)'], musculos_secundarios: [],
    passo_a_passo: ['De pé, pés na largura dos ombros, joelhos soltos.', 'Cruze os braços no peito.', 'Gire o tronco devagar para um lado e para o outro, com o quadril parado de frente.'],
    erros_comuns: ['Girar com tranco.', 'Girar os joelhos junto (o giro é do tronco).'],
    respiracao: 'Respire normalmente.', dica_estacao: null, unidade: 'segundos', por_lado: false, passo_progressao: null, registra_carga: false,
  },
  // --------------------------------------------------------------- alongamentos
  ...([
    ['along-peitoral', 'Alongamento de peitoral', 'Chest stretch', 'superior', ['Peito', 'Ombro (frente)'],
      ['Fique de lado para uma parede ou para a coluna da estação.', 'Apoie a palma e o antebraço, cotovelo na altura do ombro.', 'Gire o corpo devagar para o lado oposto até sentir o peito alongar.', 'Segure e troque de lado.']],
    ['along-costas', 'Alongamento de costas', 'Lat stretch', 'superior', ['Costas (latíssimo)'],
      ['Fique de frente para a estação, segure a coluna com uma mão na altura do ombro.', 'Leve o quadril para trás, deixando o braço esticado.', 'Sinta alongar a lateral das costas. Segure e troque de lado.']],
    ['along-triceps', 'Alongamento de tríceps', 'Triceps stretch', 'superior', ['Tríceps'],
      ['Levante um braço e dobre o cotovelo, levando a mão para as costas.', 'Com a outra mão, empurre o cotovelo de leve para trás.', 'Segure e troque de lado.']],
    ['along-posterior', 'Alongamento de posterior de coxa (deitado)', 'Lying hamstring stretch', 'inferior', ['Posterior de coxa'],
      ['Deite de barriga para cima.', 'Suba uma perna esticada e segure atrás da coxa (ou use uma toalha no pé).', 'Puxe de leve até sentir alongar atrás da coxa, sem dor no joelho.', 'Segure e troque de perna.']],
    ['along-ombro', 'Alongamento de ombro', 'Cross-body shoulder stretch', 'superior', ['Ombro (parte de trás)'],
      ['Passe um braço esticado na frente do peito.', 'Com a outra mão, puxe esse braço de leve em direção ao peito.', 'Segure e troque de lado.']],
    ['along-biceps', 'Alongamento de bíceps', 'Biceps stretch', 'superior', ['Bíceps', 'Peito'],
      ['Entrelace as mãos atrás das costas, braços esticados.', 'Suba as mãos devagar, abrindo o peito.', 'Segure sem dor.']],
    ['along-panturrilha', 'Alongamento de panturrilha', 'Calf stretch', 'inferior', ['Panturrilha'],
      ['Apoie as mãos na parede.', 'Leve uma perna para trás, calcanhar no chão e joelho reto.', 'Incline o corpo para a frente até sentir a panturrilha. Segure e troque.']],
    ['along-quadriceps', 'Alongamento de quadríceps (deitado de lado)', 'Side-lying quad stretch', 'inferior', ['Quadríceps (frente da coxa)'],
      ['Deite de lado.', 'Dobre o joelho de cima e segure o pé com a mão.', 'Leve o pé em direção ao glúteo só até sentir a frente da coxa. Se doer o joelho, pule este.', 'Segure e troque de lado.']],
    ['along-quadril', 'Alongamento de quadril', 'Knee across the body', 'inferior', ['Glúteos', 'Quadril', 'Lombar'],
      ['Deite de barriga para cima, braços abertos.', 'Dobre um joelho e leve-o para o lado oposto do corpo.', 'Mantenha os ombros no chão. Segure e troque de lado.']],
  ] as const).map(([slug, nome, nome_en, grupo, musc, passos]): Ex => ({
    slug, nome, nome_en, tipo: 'alongamento', grupo,
    musculos_principais: [...musc], musculos_secundarios: [], passo_a_passo: [...passos],
    erros_comuns: ['Dar “balanços” (fique parado no alongamento).', 'Forçar até doer: o certo é um puxão leve e confortável.'],
    respiracao: 'Respire fundo e devagar; a cada saída de ar, relaxe um pouco mais.',
    dica_estacao: null, unidade: 'segundos', por_lado: !['along-biceps'].includes(slug), passo_progressao: null, registra_carga: false,
  })),
]

export const EXERCICIOS: Exercicio[] = LISTA.map(({ gif: _g, ...e }, i) => ({ ...e, id: i + 1, gif_url: `gifs/${e.slug}.gif`, video_url: null }))

const id = (slug: string) => {
  const e = EXERCICIOS.find((x) => x.slug === slug)
  if (!e) throw new Error(`Exercício desconhecido: ${slug}`)
  return e.id
}

export const TREINOS: Treino[] = [
  { id: 1, codigo: 'A', nome: 'Treino A' },
  { id: 2, codigo: 'B', nome: 'Treino B' },
  { id: 3, codigo: 'LEVE', nome: 'Sessão Leve' },
]

type Linha = [slug: string, bloco: TreinoExercicio['bloco'], series: number, repsMin: number | null, repsMax: number | null, teto: number | null, prescricao: string | null]
const AQUEC: Linha[] = [
  ['marcha', 'aquecimento', 1, null, null, null, '3 min'],
  ['circulos-braco', 'aquecimento', 1, null, null, null, '1 min (30 s para a frente, 30 s para trás)'],
  ['rotacao-ombro', 'aquecimento', 1, null, null, null, '1 min'],
  ['rotacao-tronco', 'aquecimento', 1, null, null, null, '1 min'],
  ['marcha', 'aquecimento', 1, null, null, null, '2 min, mais leve, para terminar'],
]
const MAQ = (slug: string): Linha => [slug, 'principal', 2, 12, 15, null, null]
const ALONG = (slug: string, p = '30 s cada lado'): Linha => [slug, 'alongamento', 1, null, null, null, p]

const MONTAGEM: Record<string, Linha[]> = {
  A: [
    ...AQUEC,
    MAQ('supino'), MAQ('puxador-alto'), MAQ('desenvolvimento'), MAQ('rosca-direta'), MAQ('triceps-polia'),
    ['ponte-gluteo', 'principal', 2, 12, null, 20, null],
    ['elevacao-perna', 'principal', 2, 10, null, 15, null],
    ['prancha', 'principal', 2, 20, null, 60, null],
    ALONG('along-peitoral'), ALONG('along-costas'), ALONG('along-triceps'), ALONG('along-posterior'),
  ],
  B: [
    ...AQUEC,
    MAQ('peck-deck'), MAQ('remada-baixa'), MAQ('pullover'), MAQ('encolhimento'), MAQ('rosca-inversa'),
    ['abducao-quadril', 'principal', 2, 12, null, 20, null],
    ['panturrilha', 'principal', 2, 15, null, 25, null],
    ['abdominal-crunch', 'principal', 2, 12, null, 20, null],
    ALONG('along-ombro'), ALONG('along-biceps', '30 s'), ALONG('along-panturrilha'), ALONG('along-posterior'),
  ],
  LEVE: [
    ['marcha', 'aquecimento', 1, null, null, null, '5 min (ou caminhada leve)'],
    ['elevacao-perna', 'principal', 2, 10, null, null, '2 × 10 por perna'],
    ['ponte-gluteo', 'principal', 2, 12, null, null, '2 × 12'],
    ['abducao-quadril', 'principal', 2, 12, null, null, '2 × 12 por perna'],
    ALONG('along-posterior'), ALONG('along-quadriceps', '30 s cada lado — só se não doer'), ALONG('along-panturrilha'), ALONG('along-quadril'),
  ],
}

export const TREINO_EXERCICIOS: TreinoExercicio[] = (() => {
  const out: TreinoExercicio[] = []
  for (const t of TREINOS) {
    MONTAGEM[t.codigo].forEach(([slug, bloco, series, reps_min, reps_max, teto, prescricao], i) => {
      out.push({ id: out.length + 1, treino_id: t.id, exercicio_id: id(slug), bloco, ordem: i + 1, series, reps_min, reps_max, teto, prescricao })
    })
  }
  return out
})()
