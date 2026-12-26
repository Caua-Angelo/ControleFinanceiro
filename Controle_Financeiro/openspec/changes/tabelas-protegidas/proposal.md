# Tabelas protegidas no Supabase

## Why

O Supabase publica as tabelas do banco numa API própria, que o Octapod não usa. Sete tabelas estão sem a proteção por linha (RLS): `Usuario`, `Transacao`, `Cartao`, `Categoria`, `CompraParcelada`, `Parcela` e `__EFMigrationsHistory`. Quem tiver o endereço do projeto e a chave pública dele consegue ler, alterar e apagar o conteúdo delas, sem login no Octapod.

A consulta feita pelo Cauã em 26/12/2026 confirmou as sete. Num banco local do Supabase com as mesmas tabelas, o acesso público leu os usuários e apagou uma transação. A chave pública não aparece no site nem no histórico do código, então não há sinal de uso, mas ela não é feita para ser segredo.

## What Changes

- Um script liga a proteção nas sete tabelas. O acesso de fora passa a ver tudo vazio e não altera nada.
- A mesma mudança vira uma migration, para um banco novo já nascer com todas as tabelas protegidas.
- Um teste passa a falhar se uma tabela nova for criada sem a proteção.
- O CI ganha um Postgres de teste. Sem ele, os testes de migration eram pulados em silêncio, inclusive este.

Nada muda para quem usa o site. Nenhum dado é alterado.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `isolamento-usuarios`: os dados só saem do banco pela API do Octapod.

## Impact

- **Banco:** o Cauã roda o script uma vez, no SQL Editor ou no DBeaver. Não depende de publicação e pode ser feito antes do PR.
- **API:** uma migration e testes, sem mudança nas respostas.
- **CI:** `.github/workflows/backend.yml` passa a rodar os testes que precisam de banco.
- **Site:** nenhum arquivo.
