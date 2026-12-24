# Tasks

## 1. Dias úteis

- [ ] 1.1 Criar `Utils/diasUteis.ts` com os feriados do ano, o nome do feriado de uma data e o próximo dia útil. Verificar em `Utils/diasUteis.test.ts` com as datas de 2026 e 2027, o caso 10/10/2026 para 13/10/2026, a virada de mês e de ano e o 20 de novembro antes de 2024.
- [ ] 1.2 Calcular em `Utils/fatura.ts` o vencimento e o dia de pagamento da fatura de um cartão no mês, com o dia 31 em mês curto. Verificar em `Utils/fatura.test.ts`, incluindo que o total de cada mês não muda.

## 2. Telas

- [ ] 2.1 Mostrar feriados e pagamentos de fatura em `CalendarioMes.tsx`, na grade e na lista do celular. Verificar em `CalendarioMes.test.tsx` e `Utils/calendario.test.ts`, incluindo os filtros, os valores escondidos e a fatura que passa para o mês seguinte.
- [ ] 2.2 Mostrar o dia de pagamento em `ResumoFatura.tsx` e `CardFatura.tsx`. Verificar em `ColunaLateral.test.tsx` e `CardFatura.test.tsx`.
- [ ] 2.3 Mostrar o dia de pagamento nas folhas de `ComprasParceladas.tsx`. Verificar em `ComprasParceladas.test.tsx`.

## 3. Conferência

- [ ] 3.1 Rodar lint, testes e build do front, e conferir as telas em 390px e 1440px.
