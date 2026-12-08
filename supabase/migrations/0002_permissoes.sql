-- Permissões de acesso pela API (projetos novos do Supabase não liberam tabelas criadas no SQL Editor).
-- Quem protege os dados continua sendo a RLS da 0001: aqui só se libera o acesso para usuários logados.
-- Rodar uma vez no SQL Editor, depois da 0001.

grant usage on schema public to authenticated;

-- Catálogo: só leitura.
grant select on exercicios, treinos, treino_exercicios to authenticated;

-- Dados pessoais: a RLS limita cada um às próprias linhas.
grant select, insert, update, delete on sessoes, series, progressao, configuracoes to authenticated;

-- Visitante sem login não acessa nada.
revoke all on exercicios, treinos, treino_exercicios, sessoes, series, progressao, configuracoes from anon;
