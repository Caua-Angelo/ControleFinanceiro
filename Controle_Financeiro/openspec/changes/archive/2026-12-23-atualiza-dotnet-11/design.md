# Design

## Context

O Npgsql 11 passou a gerar SQL para o Postgres 16 ou mais novo. Até a versão 10, o padrão era o 14. A versão do servidor no Supabase não foi conferida.

## Decisions

- **Fixar o Postgres 14 em `ConfiguracaoPostgres`**: mantém o padrão anterior, sem depender da versão do Supabase. A alternativa era aceitar o padrão novo e correr o risco de gerar SQL que o servidor não entende.
- **Subir todos os pacotes juntos**: o provedor do Postgres 11 exige o EF Core 11, que exige o .NET 11.

## Risks / Trade-offs

- O .NET 10 e o .NET 11 têm fim de suporte no mesmo dia, 14/11/2028, então a mudança não aumenta o prazo de suporte.
