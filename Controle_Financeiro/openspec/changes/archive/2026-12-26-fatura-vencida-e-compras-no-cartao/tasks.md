## 1. Prazo da fatura na aba Cartões

- [x] 1.1 Passar `hoje` da página para `CardFatura` e mostrar "O prazo foi até …" depois do dia de pagamento. Verificar em `src/Components/CardFatura.test.tsx`: véspera, no próprio dia, dia seguinte e pagamento adiado com o motivo.

## 2. Compra no cartão no calendário

- [x] 2.1 Tirar o sinal do valor da compra no cartão, com o valor visível e escondido. Verificar em `src/Utils/calendario.test.ts`: cartão sem sinal; entrada, saída e investimento com sinal.
- [x] 2.2 Mostrar a explicação quando há compra no cartão no filtro atual, no computador e no celular. Verificar em `src/Components/CalendarioMes.test.tsx`: com compra, sem compra e no filtro "Saídas".
- [x] 2.3 Anunciar "1 fatura", sem "para pagar", nos dias que já passaram. Verificar em `src/Components/CalendarioMes.test.tsx`.

## 3. Conferência

- [x] 3.1 Rodar `npm run lint`, `npm test`, `npm run build` e `npm run lighthouse`.
- [x] 3.2 Passar o WAVE na Visão geral e em Cartões, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
