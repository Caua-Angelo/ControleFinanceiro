# Proposal

## Why

A aba Transações só filtra pela descrição, dentro do mês escolhido e com os acentos exatos. Para achar todos os lançamentos de um ativo, ou descobrir de onde veio um valor do extrato, a pessoa precisa passar mês a mês.

## What Changes

- O campo "Descrição" vira "Buscar" e aceita descrição, nome do ativo ou valor.
- A busca olha todos os meses. Um seletor permite ficar só no mês do Período.
- Maiúsculas e acentos não fazem diferença, e as palavras podem vir em qualquer ordem.
- O resultado mostra a soma de Receitas, Despesas e Investimentos encontrados.
- Compras parceladas também são achadas, pelo valor total ou pelo da parcela.

## Capabilities

### New Capabilities

- `busca-transacoes`: buscar lançamentos por descrição, ativo ou valor.

### Modified Capabilities

- `resumo-calendario-abas`: a lista da aba Transações deixa de seguir o Período enquanto há busca em todos os meses.

## Impact

- **Front-End**: `Components/GestaoTransacoes.tsx` e o novo `Utils/busca.ts`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Fora do escopo**: busca na Visão geral e na aba Cartões, busca na lista "Recorrentes", faixa de valores (de/até) e posição por ativo (carteira de investimentos).
