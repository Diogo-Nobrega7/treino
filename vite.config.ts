import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

/** Lista os arquivos para o service worker guardar tudo na instalação (app e GIFs abrem sem internet). */
const listaOffline = (): Plugin => ({
  name: 'lista-offline',
  generateBundle(_, bundle) {
    const arquivos = Object.keys(bundle).filter((n) => n.startsWith('assets/')).map((n) => `./${n}`)
    const gifs = readdirSync(fileURLToPath(new URL('./public/gifs', import.meta.url))).filter((n) => n.endsWith('.gif')).map((n) => `./gifs/${n}`)
    this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify([...arquivos, ...gifs]) })
  },
})

// base './' = funciona em qualquer endereço (GitHub Pages publica em /<repositório>/).
export default defineConfig({
  base: './',
  plugins: [react(), listaOffline()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node' },
})
