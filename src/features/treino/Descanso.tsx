/** Cronômetro de descanso entre séries (60–90 s): barra fixa na parte de baixo da tela.
 *  Aos 60 s avisa que já pode ir (bipe curto + vibração); no fim, bipe longo + vibração. */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Plus, SkipForward, Timer } from 'lucide-react'
import { Camada, cx } from '@/components/ui'

export const DESCANSO_MIN = 60

interface Estado { inicio: number; total: number; avisou60: boolean; avisouFim: boolean }
let atual: Estado | null = null
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((f) => f())

let audio: AudioContext | null = null
/** Precisa ser chamado num toque (os navegadores só liberam som depois de uma ação do usuário). */
function prepararSom() {
  try { audio ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)(); audio.resume() } catch { /* sem som */ }
}
function bipe(ms: number, vezes = 1) {
  if (!audio) return
  for (let i = 0; i < vezes; i++) {
    const t = audio.currentTime + i * (ms / 1000 + 0.12)
    const o = audio.createOscillator(), g = audio.createGain()
    o.frequency.value = 880
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000)
    o.connect(g).connect(audio.destination)
    o.start(t); o.stop(t + ms / 1000 + 0.05)
  }
}
const vibrar = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { /* sem vibração */ } }

export function iniciarDescanso(segundos: number) {
  prepararSom()
  atual = { inicio: Date.now(), total: segundos, avisou60: false, avisouFim: false }
  avisar()
}
export function pararDescanso() { atual = null; avisar() }
function somar(s: number) { if (atual) { atual = { ...atual, total: atual.total + s }; avisar() } }

export function useDescanso() {
  return useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, () => atual)
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

export function BarraDescanso() {
  const d = useDescanso()
  const [, tique] = useState(0)
  useEffect(() => {
    if (!d) return
    const id = setInterval(() => {
      if (!atual) return
      const passou = (Date.now() - atual.inicio) / 1000
      if (!atual.avisou60 && passou >= DESCANSO_MIN && atual.total > DESCANSO_MIN) { atual.avisou60 = true; bipe(150); vibrar(200) }
      if (!atual.avisouFim && passou >= atual.total) { atual.avisouFim = true; bipe(400, 2); vibrar([300, 150, 300]) }
      tique((x) => x + 1)
    }, 250)
    return () => clearInterval(id)
  }, [d])
  if (!d) return null
  const passou = Math.floor((Date.now() - d.inicio) / 1000)
  const falta = d.total - passou
  const pronto = falta <= 0, podeIr = passou >= DESCANSO_MIN
  // Portal (Camada): `main` tem animação com transform, que prenderia o `fixed` dentro dela.
  return (
    <Camada>
    <div className="fixed inset-x-0 bottom-[76px] lg:bottom-4 lg:left-[248px] z-30 px-3 pointer-events-none">
      <div role="timer" aria-live="off" className={cx('surgir pointer-events-auto mx-auto max-w-xl rounded-2xl p-3 shadow-lg ring-1 flex items-center gap-3',
        pronto ? 'bg-ok text-white ring-ok' : 'bg-night text-white ring-white/10')}>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10"><Timer size={22} /></span>
        <div className="flex-1 min-w-0">
          <p className="titulo text-[30px] leading-none num">{pronto ? 'Bora!' : mmss(falta)}</p>
          <p className="text-[13px] text-white/75 mt-0.5">{pronto ? 'Descanso completo: próxima série.' : podeIr ? 'Já pode ir, se estiver pronto.' : `Descanso: pode ir a partir de ${DESCANSO_MIN} s`}</p>
          {!pronto && <div className="mt-1.5 h-1.5 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-white/80 transition-[width] duration-300" style={{ width: `${Math.min(100, (passou / d.total) * 100)}%` }} /></div>}
        </div>
        {!pronto && <button type="button" onClick={() => somar(15)} className="h-11 rounded-lg px-2.5 bg-white/10 text-[14px] font-semibold flex items-center gap-1"><Plus size={15} />15 s</button>}
        <button type="button" onClick={pararDescanso} aria-label="Fechar cronômetro" className="h-11 rounded-lg px-3 bg-white/15 text-[14px] font-semibold flex items-center gap-1"><SkipForward size={16} />{pronto ? 'OK' : 'Pular'}</button>
      </div>
    </div>
    </Camada>
  )
}
