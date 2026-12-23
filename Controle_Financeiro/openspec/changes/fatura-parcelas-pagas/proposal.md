# Proposal

## Why

Quando uma parcela é marcada como paga, ela some da fatura e o total do mês diminui. A fatura de um mês já pago chega a mostrar R$ 0,00, e o gráfico por mês perde o histórico. O total de Despesas conta a parcela paga, então os dois números não batem.

## What Changes

- A fatura passa a somar todas as parcelas do mês, pagas ou não. Vale para o total, o total de cada cartão, o gráfico por mês, o número da aba "Cartões" e a fatura da Visão geral.
- A parcela paga continua no extrato, com a etiqueta "Paga".
- Abaixo do total aparece quanto dele já foi pago em parcelas, quando houver.

## Capabilities

### New Capabilities

- `fatura-cartao`: o que entra na fatura do mês e como as parcelas pagas aparecem.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: `Pages/index.tsx`, `CardFatura.tsx` e um arquivo novo, `Utils/fatura.ts`, com a regra da fatura.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
