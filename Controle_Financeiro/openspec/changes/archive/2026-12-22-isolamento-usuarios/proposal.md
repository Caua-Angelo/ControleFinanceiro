# Proposal

## Why

A API já separa os dados de cada conta, mas quase nada disso era testado em cartões, categorias e parcelas. Uma mudança futura poderia abrir os dados de uma conta para outra sem ninguém notar. Além disso, mexer na parcela de outra conta respondia 401, e o site trata 401 como sessão vencida e manda a pessoa para o login.

## What Changes

- Testes em que uma conta tenta ler, alterar, excluir e usar os dados de outra.
- Pagar ou reabrir a parcela de outra conta responde 403, como já acontece com compras e transações.

## Capabilities

### New Capabilities

- `isolamento-usuarios`: cada conta só acessa os próprios dados.

### Modified Capabilities

Nenhuma.

## Impact

- **API**: `CompraParceladaService`, só no status da resposta. Sem migration e sem mudança nas rotas.
- **Site**: sem mudança.
