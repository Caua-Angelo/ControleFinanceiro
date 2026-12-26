## Why

Duas informações sobre o cartão confundem quem usa o app:

- Na aba "Cartões", a fatura continua com "Pagar até qui, 10/12" depois do dia 10, como se ainda desse tempo.
- No calendário da Visão geral, a compra no cartão aparece com sinal de menos no dia da compra, e a fatura que inclui essa compra aparece de novo no dia de pagar. Parece que o mesmo gasto saiu duas vezes. Os totais estão certos; só a aparência engana.

## What Changes

- Depois do dia de pagamento, o extrato troca "Pagar até qui, 10/12" por "O prazo foi até qui, 10/12". No próprio dia ainda aparece "Pagar até".
- No calendário, o valor da compra no cartão perde o sinal de menos e continua roxo: "350" em vez de "−350". Vale para a grade, a lista do dia e a lista do celular.
- Quando há compra no cartão à vista no calendário, uma linha explica: "Compras no cartão aparecem sem sinal porque são pagas na fatura."
- Para o leitor de tela, uma fatura de dia que já passou deixa de ser anunciada como "para pagar".

Fora do escopo: totais, saldo, gráficos, filtros, contas da fatura e a API. O app não passa a dizer se a fatura foi paga, porque só as parcelas têm essa informação.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `fatura-cartao`: o texto do dia de pagamento muda depois que o prazo passa.
- `resumo-calendario-abas`: a compra no cartão aparece sem sinal, com a explicação, e a fatura vencida não é anunciada como "para pagar".

## Impact

- Só o site: `CardFatura.tsx`, `CalendarioMes.tsx` e `Utils/calendario.ts`, com os testes deles.
- Sem mudança na API, no banco e nos pacotes.
