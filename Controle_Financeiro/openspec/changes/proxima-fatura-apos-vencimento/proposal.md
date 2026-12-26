# Próxima fatura depois do vencimento

## Why

A aba Cartões abre sempre na fatura do mês atual. Depois que ela vence, o que interessa é saber quanto pagar no mês seguinte, e hoje é preciso trocar o mês à mão toda vez. O Cauã pediu isso em 26/12/2026, com uma opção para cada pessoa escolher.

## What Changes

- O Perfil ganha a opção "Mostrar a próxima fatura depois do vencimento". Ela começa desligada e fica salva na conta.
- Com a opção ligada, a aba Cartões abre no mês seguinte quando nenhuma fatura do mês atual vence mais. Com cartões que vencem nos dias 10 e 15, a troca acontece no dia 16. No próprio dia de pagar, a fatura ainda aparece.
- Uma linha explica a troca: "Não há mais fatura vencendo em dezembro. Esta é a próxima."
- No computador, o nome da aba mostra de que mês é o valor: "Cartões · jan R$ 1.668".
- Os outros meses continuam disponíveis em "Mês da fatura".

Fora do escopo: o mês da Visão geral, que continua no atual; mudar cartão por cartão, porque o total e o gráfico da aba são de um mês só; e saber se a fatura foi paga, informação que o app não tem.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `fatura-cartao`: mês em que a aba Cartões abre.
- `perfil`: opção salva na conta.
- `resumo-filtro-mensal`: a fatura só acompanha o Período depois que a pessoa escolhe um mês.

## Impact

- **Banco:** coluna nova `MostrarProximaFatura` em `Usuario`, com o valor falso nas contas atuais. O script do Supabase precisa rodar antes do merge.
- **API:** `GET /api/usuarios/me` devolve `mostrarProximaFatura`, e `PUT /api/usuarios/me/proxima-fatura` grava.
- **Site:** `Perfil.tsx`, `Pages/index.tsx`, `CardFatura.tsx`, `Utils/fatura.ts` e `Utils/useProximaFatura.ts` (novo).
