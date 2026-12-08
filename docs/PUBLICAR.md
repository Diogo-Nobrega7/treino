# Como publicar (Supabase + GitHub Pages)

Resultado: um link `https://diogo-nobrega7.github.io/treino/` com login por e-mail e senha.
Os dados ficam no Supabase e **só a sua conta** consegue ler ou mudar (RLS). Uns 15 minutos, uma vez só. Grátis.

## Parte 1 — Banco (Supabase)

1. supabase.com → **New project** (nome: `treino`, região São Paulo). Guarde a senha do banco.
2. **SQL Editor → New query**: cole **todo** o `supabase/migrations/0001_inicial.sql` → **Run** ("Success").
2b. Nova query: cole **todo** o `supabase/migrations/0002_permissoes.sql` → **Run**.
3. Nova query: cole **todo** o `supabase/seed.sql` → **Run**. Isso cria os exercícios e os treinos A, B e Leve.
   (Pode rodar de novo quando o programa mudar: o histórico não é apagado.)
4. **Criar sua conta:** **Authentication → Users → Add user → Create new user**, com seu e-mail e uma senha forte,
   marcando **Auto Confirm User**.
5. **Bloquear cadastro aberto:** **Authentication → Sign In / Providers → Email** → desligue
   **Allow new users to sign up** → Save.
6. **Chaves públicas:** **Project Settings → API Keys**: a **Project URL** e a **Publishable key** (`sb_publishable_…`;
   em projetos antigos, a `anon public`). Podem ficar no site: quem protege os dados é o login + RLS.
   **Nunca** use a `service_role`/`secret` no site.
7. **"Esqueci minha senha":** **Authentication → URL Configuration**:
   - Site URL: `https://diogo-nobrega7.github.io/treino/`
   - Redirect URLs → Add URL: `https://diogo-nobrega7.github.io/treino/**`

## Parte 2 — Site (GitHub Pages)

1. Repositório `treino` **público** (o Pages grátis exige; o código fica visível, seus dados não).
2. **Settings → Secrets and variables → Actions → aba Variables → New repository variable**:
   - `VITE_SUPABASE_URL` = a Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = a publishable key
3. **Settings → Pages → Source: GitHub Actions**.
4. **Actions → Publicar no GitHub Pages → Run workflow** (ou qualquer push na `main`). Em 1–2 minutos está no ar.
5. Abra o link e entre. No primeiro acesso, o programa começa naquele dia (dá para mudar em Configurações).
6. Em **Configurações**, confira o **incremento de cada placa** da sua ME200 (padrão 5 kg).

## Depois

- **Celular:** abra o link → "Adicionar à tela inicial". Funciona como app e abre sem internet
  (o treino anotado fica no aparelho até salvar).
- **Supabase pausado:** o plano grátis pausa após 7 dias sem uso: supabase.com → **Restore project** (os dados continuam).
- **Backup:** Supabase → **Table Editor** → tabela → **Export → CSV**.
