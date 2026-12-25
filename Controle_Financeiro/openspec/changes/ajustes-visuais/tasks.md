# Tasks

## 1. Barra da receita

- [x] 1.1 Pôr o texto da parte cortada pelo marcador no lado maior, sem mudar a proporção da barra. Verificação: `Components/FaixaTotais.test.tsx` (marcador na metade esquerda, na metade direita, fora da parte e lado maior estreito).

## 2. Abas

- [x] 2.1 Dar uma camada própria ao fundo da aba escolhida. Verificação: `Components/AbasResumo.test.tsx`. Complemento: conferir na tela com escala de 100% e 125%.

## 3. Contagem

- [x] 3.1 Trocar "resultado(s)" por transações e parceladas, com singular e plural. Verificação: `Components/GestaoTransacoes.test.tsx` (só transações, só parceladas, as duas e nenhuma).

## 4. Contraste e carregamento

- [x] 4.1 Criar `receita-escura`, `despesa-escura` e `investimento-escuro` e usar nas etiquetas do calendário e na etiqueta "Parcela" da fatura. Verificação: `theme/contraste.test.ts` (sobre dia comum, fim de semana e feriado), `theme/cores.test.ts` e `Components/CalendarioMes.test.tsx`.
- [x] 4.2 Guardar o lugar da barra, dos botões e do histórico enquanto os dados carregam. Verificação: `Components/FaixaTotais.test.tsx` e `Pages/index.test.tsx`.

## 5. Conferência geral

- [x] 5.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px e medir o pulo no celular.
