# CLAUDE.md — Treino em casa

Site pessoal de treino (dono: 16 anos, iniciante, estação ME200 em casa, joelho com dor leve ocasional). Ler antes de alterar.

## Stack
Vite 5 + React 18 + TypeScript strict + Tailwind 3 · Recharts · lucide-react · Vitest · Supabase (Auth + Postgres + RLS) · GitHub Pages (`.github/workflows/deploy.yml`).
Sem `VITE_SUPABASE_*` o app roda em modo local (localStorage), mesma interface (`src/data/db.ts`). Mesmo padrão do repositório Plano-de-vida.

## Regras
- Regras de treino só em `src/lib/` como funções puras, sempre com teste (`npm test`): `progressao.ts` (seção 7 da especificação), `calendario.ts`, `motor.ts`.
- Telas não falam com o Supabase: usam `useEstado()` e as ações de `src/data/store.ts`.
- Programa (exercícios, A, B, Leve) vive em `src/data/programa.ts`, só com o que a ME200 faz: polia alta com barra longa, voador (almofadas + pegadores), polia baixa na frente com pegador curto na corrente. Ela não tem supino nem desenvolvimento. Mudou? `npm run seed` e rodar `supabase/seed.sql` de novo (é idempotente; os ids são a posição na lista: só acrescente no fim).
- Banco: toda mudança é migração nova numerada; dados pessoais têm `user_id default auth.uid()` + RLS "só o dono"; catálogo só leitura.
- Segurança do joelho (não remover): sem agachamento/extensor/flexor; perna sem carga; dor no joelho trava a progressão das pernas; avisos fixos em `features/comum.tsx`.
- O treino em andamento fica em localStorage (`features/treino/rascunho.ts`) até salvar.
- Camadas fixas (modal, cronômetro) usam portal (`Camada`/`Modal`), porque `main` tem animação com transform.
- Design: tokens em `src/index.css` (escuro padrão), fonte maior (16px) e botões grandes: é usado com o celular longe.
- Textos em português, voz ativa, sem jargão. Nada de dado inventado.

## Commits
Sempre em nome do Diogo: autor `Diogo Nóbrega <168549527+Diogo-Nobrega7@users.noreply.github.com>`,
sem linhas de coautoria ou de sessão no fim da mensagem (pedido do dono do repositório).

## Comandos
`npm run dev` · `npm test` · `npm run typecheck` · `npm run build` · `npm run seed`
