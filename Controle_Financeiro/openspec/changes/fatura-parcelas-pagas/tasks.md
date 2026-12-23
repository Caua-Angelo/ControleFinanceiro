# Tasks

## 1. Regra da fatura

- [ ] 1.1 Criar `Utils/fatura.ts` com os itens da fatura de um mês, incluindo as parcelas pagas. Verificação: novo `Utils/fatura.test.ts` (parcela paga conta, compra depois do fechamento, soma por mês).
- [ ] 1.2 Usar a função no mês escolhido e no gráfico em `Pages/index.tsx`. Verificação: `Pages/index.abas.test.tsx` (mesmo total na aba, no card e na Visão geral com parcela paga) e `Pages/index.grafico.test.tsx`.

## 2. Tela

- [ ] 2.1 Mostrar a etiqueta "Paga", o valor já pago e os novos textos vazios em `CardFatura.tsx`. Verificação: novo `Components/CardFatura.test.tsx` (etiqueta, valor só quando há parcela paga, olhinho).

## 3. Conferência geral

- [ ] 3.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
