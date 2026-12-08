# Treino em casa

Site pessoal de treino em casa (estação Podiumfit ME200), pensado para usar **no celular, durante o treino**.

- **Cronograma A/B** (corpo inteiro, 4×/semana), com o próximo treino e no máximo 2 dias de força seguidos
- **Cada exercício explicado**: animação, nomes em português/inglês, músculos, passo a passo, erros comuns e respiração
- **Registro de cada série** (carga, repetições e RIR) com cronômetro de descanso (bipe + vibração) e tela sempre acesa
- **Progressão automática**: progressão dupla 12–15 reps na máquina; reps/tempo até um teto no peso do corpo; trava das pernas se houver dor no joelho. Sempre mostra o motivo.
- **Evolução e histórico**: gráficos por exercício, treinos por semana, sessões com dor e resumo da semana anterior
- Sessão Leve, "Por que esse treino" (fontes) e Configurações (incremento da placa, meta, data de início, séries, descanso)

Tecnologia: React + TypeScript + Tailwind (Vite), Supabase (login + Postgres + RLS), GitHub Pages. Mesmo padrão do Plano-de-vida.
Sem configurar o Supabase, roda em **modo local** (dados só no navegador), bom para testar.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testa a progressão, o calendário e o programa
npm run build      # versão final em dist/
```

Para publicar (Supabase + GitHub Pages): veja [`docs/PUBLICAR.md`](docs/PUBLICAR.md).

## Organização

```
src/
  app/          rotas (routes.ts), tema, PWA
  components/   ui/ (botões, cartões, campos, modal, gráficos) e layout/
  data/         programa.ts (exercícios e treinos A/B/Leve), db.ts (único lugar que fala com o banco), store.ts
  features/     uma pasta por tela: inicio, treino, exercicios, progresso, sobre
  lib/          regras puras com testes: progressao.ts (seção 7), calendario.ts, motor.ts
supabase/
  migrations/   esquema e RLS
  seed.sql      o programa (gerado por `npm run seed` a partir de src/data/programa.ts)
scripts/        gerar-seed.ts, gerar-gifs.py
public/gifs/    animações dos exercícios
```

## Imagens

Fotos dos exercícios: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público, Unlicense),
transformadas em GIF de 2 quadros por `scripts/gerar-gifs.py`. Elevação de perna, abdução de quadril, panturrilha,
marcha e rotação de tronco não tinham foto adequada: viraram bonequinhos animados desenhados pelo mesmo script.

> Este site organiza o treino; não substitui orientação de profissional de educação física, médico ou fisioterapeuta.
