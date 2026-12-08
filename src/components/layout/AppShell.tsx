import { useState, type ReactNode } from 'react'
import { ChevronRight, Download, LogOut, Monitor, Moon, Settings, Sun, WifiOff } from 'lucide-react'
import { SECOES, link, type Rota } from '@/app/routes'
import { Marca } from './Marca'
import { useInstalar, useOnline } from '@/app/pwa'
import { cx } from '@/components/ui'
import { useTema, type Tema } from '@/app/useTema'
import { supabase, modoLocal } from '@/data/supabase'

const TEMAS: { v: Tema; i: ReactNode; n: string }[] = [
  { v: 'claro', i: <Sun size={14} />, n: 'Claro' }, { v: 'escuro', i: <Moon size={14} />, n: 'Escuro' }, { v: 'sistema', i: <Monitor size={14} />, n: 'Auto' }]

/** Menu da conta: tema, configurações, instalar e sair. */
function MenuConta({ acima = false, children }: { acima?: boolean; children: ReactNode }) {
  const [aberto, setAberto] = useState(false)
  const { tema, setTema } = useTema()
  const { podeInstalar, instalar } = useInstalar()
  return (
    <div className="relative">
      <button type="button" onClick={() => setAberto(!aberto)} aria-label="Menu da conta" aria-expanded={aberto} className="w-full">{children}</button>
      {aberto && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setAberto(false)} />
          <div className={cx('surgir absolute z-40 w-60 card p-1.5 shadow-lg', acima ? 'bottom-full mb-2 left-0' : 'top-full mt-2 right-0')}>
            <p className="px-2.5 py-2 border-b border-line mb-1 text-xs text-faint">{modoLocal ? 'Modo local · dados neste navegador' : 'Conectado ao Supabase'}</p>
            <a href={link('sobre', 'config')} onClick={() => setAberto(false)} className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted hover:text-ink hover:bg-sunken"><Settings size={15} />Configurações</a>
            <p className="px-2.5 pt-2 pb-1.5 rotulo">Tema</p>
            <div className="grid grid-cols-3 gap-1 px-1 pb-1">
              {TEMAS.map((t) => (
                <button key={t.v} type="button" onClick={() => setTema(t.v)} aria-pressed={tema === t.v}
                  className={cx('flex flex-col items-center gap-1 rounded-md py-2 text-[11.5px] font-medium transition-colors', tema === t.v ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-sunken')}>{t.i}{t.n}</button>
              ))}
            </div>
            {podeInstalar && <button type="button" onClick={() => { setAberto(false); instalar() }} className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-brand hover:bg-brand-soft"><Download size={15} />Instalar o app</button>}
            {supabase && <button type="button" onClick={() => supabase!.auth.signOut()} className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-bad hover:bg-bad-soft"><LogOut size={15} />Sair</button>}
          </div>
        </>
      )}
    </div>
  )
}

const Avatar = () => <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#6A93FF] to-[#1D3FC2] text-white ring-2 ring-surface"><Settings size={16} /></span>

function Sidebar({ rota }: { rota: Rota }) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[248px] flex-col border-r border-line bg-surface/70 backdrop-blur-xl">
      <div className="flex h-14 items-center px-4"><a href={link('inicio')} aria-label="Início"><Marca /></a></div>
      <nav aria-label="Principal" className="mt-2 flex-1 overflow-y-auto px-3 pb-4">
        <ul className="flex flex-col gap-0.5">
          {SECOES.map((s) => {
            const ativa = rota.secao === s.id
            return (
              <li key={s.id}>
                <a href={link(s.id)} aria-current={ativa && !s.abas.length ? 'page' : undefined}
                  className={cx('group flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[14.5px] font-medium transition-colors', ativa ? 'bg-brand-soft text-ink' : 'text-muted hover:text-ink hover:bg-sunken')}>
                  <s.icone size={17} className={ativa ? 'text-brand' : 'text-faint group-hover:text-muted'} />
                  <span className="flex-1">{s.nome}</span>
                  {s.abas.length > 0 && <ChevronRight size={14} className={cx('text-faint transition-transform', ativa && 'rotate-90')} />}
                </a>
                {ativa && s.abas.length > 0 && (
                  <ul className="entrar ml-[19px] mt-0.5 mb-1 flex flex-col border-l border-line pl-2.5">
                    {s.abas.map((a) => (
                      <li key={a.id}>
                        <a href={link(s.id, a.id)} aria-current={rota.aba === a.id ? 'page' : undefined}
                          className={cx('relative flex h-9 items-center rounded-md px-2.5 text-[14px] transition-colors',
                            rota.aba === a.id ? 'text-ink font-medium bg-sunken before:absolute before:-left-[11px] before:top-1.5 before:bottom-1.5 before:w-0.5 before:rounded-full before:bg-brand' : 'text-muted hover:text-ink')}>
                          {a.nome}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-t border-line p-3">
        <MenuConta acima>
          <span className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-sunken transition-colors">
            <Avatar /><span className="text-[13.5px] font-medium">Conta e tema</span>
          </span>
        </MenuConta>
      </div>
    </aside>
  )
}

export function AppShell({ rota, children }: { rota: Rota; children: ReactNode }) {
  const secao = SECOES.find((s) => s.id === rota.secao)
  const aba = secao?.abas.find((a) => a.id === rota.aba)
  const online = useOnline()

  return (
    <div className="min-h-screen">
      <Sidebar rota={rota} />
      <div className="lg:pl-[248px] pb-28 lg:pb-0">
        <header className="sticky top-0 z-20 border-b border-line bg-bg/75 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-[1100px] items-center gap-3 px-4 md:px-8">
            <a href={link('inicio')} aria-label="Início" className="lg:hidden"><Marca /></a>
            <nav aria-label="Você está em" className="hidden lg:flex items-center gap-1.5 text-[13px] text-faint">
              <span>{secao?.nome}</span>
              {aba && <><ChevronRight size={13} /><span className="text-ink font-medium">{aba.nome}</span></>}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              {!online && <span className="flex items-center gap-1.5 rounded-full bg-fire-soft px-2.5 py-0.5 text-[12px] font-medium text-fire" title="Sem internet: o treino continua anotado no aparelho, mas só salva quando a conexão voltar."><WifiOff size={13} />Sem internet</span>}
              {modoLocal && <span title="Os dados ficam só neste navegador. Para salvar online, configure o Supabase." className="hidden sm:inline-flex rounded-full border border-line px-2.5 py-0.5 text-[12px] text-faint">Modo local</span>}
              <div className="lg:hidden"><MenuConta><Avatar /></MenuConta></div>
            </div>
          </div>
          {secao && secao.abas.length > 0 && (
            <div className="lg:hidden border-t border-line/60">
              <nav aria-label={secao.nome} className="flex gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
                {secao.abas.map((a) => (
                  <a key={a.id} href={link(secao.id, a.id)} aria-current={rota.aba === a.id ? 'page' : undefined}
                    className={cx('whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors',
                      rota.aba === a.id ? 'bg-brand text-brand-ink' : 'text-muted bg-sunken hover:text-ink')}>{a.nome}</a>
                ))}
              </nav>
            </div>
          )}
        </header>

        <main key={rota.secao + rota.aba} className="entrar mx-auto max-w-[1100px] px-4 md:px-8 py-5 md:py-8">{children}</main>
        <footer className="mx-auto max-w-[1100px] px-4 md:px-8 pb-6 text-[12px] text-faint">
          Fotos dos exercícios: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer" className="underline">free-exercise-db</a> (domínio público). Não substitui orientação profissional.
        </footer>
      </div>

      <nav aria-label="Principal" className="lg:hidden fixed bottom-0 inset-x-0 z-20 border-t border-line bg-surface/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {SECOES.map((s) => {
            const ativa = rota.secao === s.id
            return (
              <a key={s.id} href={link(s.id)} aria-current={ativa ? 'page' : undefined} className={cx('relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-[12px] font-medium transition-colors', ativa ? 'text-brand' : 'text-faint')}>
                {ativa && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" />}
                <s.icone size={22} strokeWidth={ativa ? 2.4 : 1.9} />{s.nome}
              </a>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
