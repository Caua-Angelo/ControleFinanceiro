# Design

## Context

A API entra no Postgres com o usuário dono das tabelas, e o dono não é barrado pela proteção por linha. Isso já funciona em produção: `Meta`, `Orcamento`, `Recorrencia` e as tabelas de token estão protegidas, sem nenhuma regra de acesso, e a API lê e grava nelas.

## Decisions

1. **Ligar a proteção sem criar regras.** Sem regra, os papéis públicos do Supabase (`anon` e `authenticated`) não veem nenhuma linha. O Octapod não usa a API do Supabase, então ninguém perde acesso.
2. **Não usar `FORCE ROW LEVEL SECURITY`.** Ele barraria também o dono, e a API pararia.
3. **Conferir o dono antes.** O script compara o dono das sete tabelas com o da `Meta`, que a API já usa protegida. Se for diferente, ele para sem mudar nada.
4. **Desistir em 5 segundos.** Se o banco estiver ocupado, o script falha em vez de travar o site.
5. **Um arquivo só para o script e a migration,** como nas outras changes. Ele lista as 13 tabelas, porque num banco novo as migrations antigas não ligam a proteção.
6. **O teste olha o banco, não uma lista.** Depois de todas as migrations, nenhuma tabela do esquema `public` pode estar sem proteção.

7. **Postgres no CI.** O teste só vale se rodar antes da publicação. O banco é descartável e usa o nome que os testes exigem.
8. **Voltar a migration não reabre as tabelas.** O `Down` não faz nada, de propósito.

## Risks / Trade-offs

- **A API parar de ler uma tabela** → coberto pelas decisões 2 e 3. Para desfazer: `ALTER TABLE public."Nome" DISABLE ROW LEVEL SECURITY;`.
- **Alguém já ter acessado os dados** → o script não responde isso. Os registros da API do Supabase, no painel, mostram os acessos recentes.

## Já testado

Num banco local do Supabase, com todas as migrations e as sete tabelas abertas como em produção:

| Conferência | Antes | Depois |
| --- | --- | --- |
| Acesso público lê usuários, transações, cartões e parcelas | sim | 0 linhas |
| Acesso público apaga transação | sim | 0 linhas |
| API: cadastro, login, cartão, transação, parcelada, recorrente, meta e tema (20 passos) | certo | igual |
| Rodar o script duas vezes | | sem erro |
| Tabela com outro dono | | para sem mudar nada |

## Migration Plan

1. O Cauã roda o script e confere as 13 tabelas marcadas.
2. Abrir o site e conferir a Visão geral, a aba Transações e a aba Cartões.
3. PR com a migration e o teste, com CI verde.
4. Arquivar a change.
