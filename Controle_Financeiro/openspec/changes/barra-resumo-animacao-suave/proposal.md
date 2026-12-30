# Proposal

## Why

A barra de destino da receita na Visão geral já preenche suas partes em sequência, mas o movimento atual não parece fluido. Refinar a progressão deve deixar a leitura do gasto, do investimento e da sobra mais contínua sem alterar os valores exibidos nem a interação da barra.

## What Changes

- Suavizar a animação das partes da barra do Resumo, removendo o tranco percebido no fim do preenchimento.
- Manter a sequência gasto, investido e sobrou, com a animação completa em menos de 2 segundos.
- Preservar os balões, a ausência de repetição ao trocar de mês e o estado final imediato com movimento reduzido.
- Cobrir o comportamento ajustado com teste automatizado do frontend.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `animacoes`: refinar a exigência da barra da receita para que o preenchimento seja contínuo e sem ressalto brusco, mantendo a sequência e as condições atuais.

## Impact

- Frontend: `src/Components/FaixaTotais.tsx` e estilos de animação em `src/index.css`.
- Testes: `src/Components/FaixaTotais.test.tsx` e/ou teste de estilos relacionado.
- Sem mudanças na API, no banco ou em dependências.
