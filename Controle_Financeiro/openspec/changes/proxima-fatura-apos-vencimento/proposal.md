# Próximo mês depois do vencimento

## Why

O Resumo abre sempre no mês atual. Depois que as faturas dos cartões vencem, o que interessa é saber quanto pagar no mês seguinte, e hoje é preciso trocar o mês à mão toda vez. O Cauã pediu isso em 26/12/2026, com uma opção para cada pessoa escolher, e decidiu que vale também para a Visão geral.

## What Changes

- O Perfil ganha a opção "Mostrar a próxima fatura depois do vencimento". Ela começa desligada e fica salva na conta.
- Com a opção ligada, a Visão geral, as Transações e os Cartões abrem no mês seguinte quando nenhuma fatura do mês atual vence mais. Com cartões que vencem nos dias 10 e 15, a troca acontece no dia 16. No próprio dia de pagar, ainda aparece o mês atual.
- Uma linha abaixo das abas explica a troca: "Não há mais fatura vencendo em dezembro, então você está vendo janeiro."
- O mês atual continua a um clique, no seletor de mês. "Limpar" volta para o mês em que a tela abriu.

**O que muda para a pessoa:** com a opção ligada, um gasto lançado hoje na data de hoje fica no mês atual, e é preciso voltar um mês para vê-lo na lista.

Fora do escopo: a aba Análise, que tem o próprio período; mudar cartão por cartão, porque os totais são de um mês só; e saber se a fatura foi paga, informação que o app não tem.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `perfil`: opção salva na conta.
- `resumo-filtro-mensal`: mês em que o Resumo abre e para onde "Limpar" volta.

## Impact

- **Banco:** coluna nova `MostrarProximaFatura` em `Usuario`, com o valor falso nas contas atuais. O script do Supabase precisa rodar antes do merge.
- **API:** `GET /api/usuarios/me` devolve `mostrarProximaFatura`, e `PUT /api/usuarios/me/proxima-fatura` grava.
- **Site:** `Perfil.tsx`, `Pages/index.tsx`, `Utils/ultimosDados.ts`, e os novos `Utils/mesDeAbertura.ts` e `Utils/proximaFatura.ts`.
