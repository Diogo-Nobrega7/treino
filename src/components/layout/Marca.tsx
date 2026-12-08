/** Marca do site: halter dentro de um quadrado azul com brilho (mesmo estilo do Rumo). */
export function Simbolo({ tamanho = 30 }: { tamanho?: number }) {
  return (
    <span className="relative grid place-items-center rounded-[9px] shadow-[0_1px_0_rgb(255_255_255/.25)_inset,0_6px_16px_-6px_rgb(84_130_255/.7)]"
      style={{ width: tamanho, height: tamanho, background: 'linear-gradient(145deg, #6A93FF 0%, #2F5BEA 55%, #1D3FC2 100%)' }}>
      <svg width={tamanho * 0.6} height={tamanho * 0.6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
      </svg>
    </span>
  )
}

export function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Simbolo />
      <span className={`text-[19px] font-semibold tracking-[-0.04em] ${claro ? 'text-white' : 'text-ink'}`}>treino</span>
    </span>
  )
}
