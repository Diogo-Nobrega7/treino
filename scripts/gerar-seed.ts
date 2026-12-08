/** Gera supabase/seed.sql a partir de src/data/programa.ts (npm run seed).
 *  O seed apaga e recria o catálogo; o histórico do usuário não é tocado. */
import { writeFileSync } from 'node:fs'
import { EXERCICIOS, TREINOS, TREINO_EXERCICIOS } from '../src/data/programa'

const q = (v: unknown): string => {
  if (v == null) return 'null'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.length ? `array[${v.map(q).join(', ')}]::text[]` : `'{}'::text[]`
  return `'${String(v).replace(/'/g, "''")}'`
}
// Valores sempre na ordem das colunas da primeira linha.
const linhas = (rows: Record<string, unknown>[]) => rows.map((r) => `  (${Object.keys(rows[0]).map((c) => q(r[c])).join(', ')})`).join(',\n')
const cols = (r: Record<string, unknown>) => Object.keys(r).join(', ')

const sql = `-- Programa de treino (gerado por \`npm run seed\` a partir de src/data/programa.ts — não editar à mão).
-- Rodar no SQL Editor depois de migrations/0001_inicial.sql. Pode rodar de novo sempre que o programa mudar:
-- atualiza o catálogo e mantém sessões, séries e progressão.

begin;

insert into exercicios (${cols(EXERCICIOS[0] as never)}) values
${linhas(EXERCICIOS as never)}
on conflict (id) do update set
${Object.keys(EXERCICIOS[0]).filter((c) => c !== 'id').map((c) => `  ${c} = excluded.${c}`).join(',\n')};

insert into treinos (${cols(TREINOS[0] as never)}) values
${linhas(TREINOS as never)}
on conflict (id) do update set codigo = excluded.codigo, nome = excluded.nome;

delete from treino_exercicios;
insert into treino_exercicios (${cols(TREINO_EXERCICIOS[0] as never)}) values
${linhas(TREINO_EXERCICIOS as never)};

-- Os ids acima são fixos: acerta os contadores para inserções futuras pelo painel.
select setval('exercicios_id_seq', (select max(id) from exercicios));
select setval('treinos_id_seq', (select max(id) from treinos));
select setval('treino_exercicios_id_seq', (select max(id) from treino_exercicios));

commit;
`
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`seed.sql: ${EXERCICIOS.length} exercícios, ${TREINOS.length} treinos, ${TREINO_EXERCICIOS.length} itens`)
