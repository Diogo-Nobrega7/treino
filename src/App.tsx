import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react'
import type { Session } from '@supabase/supabase-js'
import { RefreshCw } from 'lucide-react'
import { supabase } from '@/data/supabase'
import { carregar, limpar, useEstado } from '@/data/store'
import { useRota } from '@/app/useRota'
import { useTema } from '@/app/useTema'
import { AppShell } from '@/components/layout/AppShell'
import { Marca } from '@/components/layout/Marca'
import { Button, Carregando, Falha, Toaster, Vazio, toast } from '@/components/ui'
import { LoginPage, NovaSenhaPage } from '@/features/auth/LoginPage'
import { InicioPage } from '@/features/inicio/InicioPage'
import { TreinoPage } from '@/features/treino/TreinoPage'

// Telas carregadas sob demanda: o primeiro acesso baixa só o necessário.
const LevePage = lazy(() => import('@/features/treino/LevePage').then((m) => ({ default: m.LevePage })))
const ExerciciosPage = lazy(() => import('@/features/exercicios/ExerciciosPage').then((m) => ({ default: m.ExerciciosPage })))
const EvolucaoPage = lazy(() => import('@/features/progresso/EvolucaoPage').then((m) => ({ default: m.EvolucaoPage })))
const HistoricoPage = lazy(() => import('@/features/progresso/HistoricoPage').then((m) => ({ default: m.HistoricoPage })))
const PorquePage = lazy(() => import('@/features/sobre/PorquePage').then((m) => ({ default: m.PorquePage })))
const ConfigPage = lazy(() => import('@/features/sobre/ConfigPage').then((m) => ({ default: m.ConfigPage })))

/** Cada tela, por "secao/aba". Seções sem abas usam "secao/" (a aba vira parâmetro). */
const PAGINAS: Record<string, ComponentType<{ aba: string }>> = {
  'inicio/': InicioPage,
  'treino/hoje': TreinoPage, 'treino/leve': LevePage,
  'exercicios/': ExerciciosPage,
  'progresso/evolucao': EvolucaoPage, 'progresso/historico': HistoricoPage,
  'sobre/porque': PorquePage, 'sobre/config': ConfigPage,
}

function Telas() {
  const rota = useRota()
  const { erro } = useEstado()
  const chave = PAGINAS[`${rota.secao}/${rota.aba}`] ? `${rota.secao}/${rota.aba}` : `${rota.secao}/`
  const Pagina = PAGINAS[chave] ?? InicioPage
  return (
    <AppShell rota={rota}>
      {erro
        ? <Vazio titulo="Não deu para carregar seus dados" texto={erro} acao={<Button icone={<RefreshCw size={15} />} onClick={() => carregar()}>Tentar de novo</Button>} />
        : <Falha key={chave}><Suspense fallback={<Carregando />}><Pagina aba={rota.aba} /></Suspense></Falha>}
    </AppShell>
  )
}

function Abertura() {
  return <div className="min-h-screen grid place-items-center"><div className="animate-pulse"><Marca /></div></div>
}

export function App() {
  useTema()
  const { pronto } = useEstado()
  const [sessao, setSessao] = useState<Session | null | undefined>(supabase ? undefined : null)
  const [recuperando, setRecuperando] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      if (evento === 'SIGNED_OUT') limpar()
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true)
      setSessao(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const logado = !supabase || !!sessao
  const usuario = sessao?.user.id
  useEffect(() => { if (logado) carregar() }, [logado, usuario])

  if (sessao === undefined) return <Abertura />
  if (recuperando) return <><NovaSenhaPage onPronto={() => { setRecuperando(false); history.replaceState(null, '', location.pathname); toast('Senha alterada!') }} /><Toaster /></>
  if (!logado) return <><LoginPage /><Toaster /></>
  if (!pronto) return <Abertura />
  return <><Telas /><Toaster /></>
}
