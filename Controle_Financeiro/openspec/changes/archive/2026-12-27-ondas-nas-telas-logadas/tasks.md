# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Fundo

- [x] 1.1 Copiar o Gradient Waves para `src/Components/reactBits/` e criar `src/Components/FundoOndas.tsx` com as cores da paleta nos dois modos. Verificação: `src/Components/FundoOndas.test.tsx`.
- [x] 1.2 Mostrar a aurora sem placa de vídeo e parar as ondas em aparelho lento ou com movimento reduzido. Verificação: `src/Components/FundoOndas.test.tsx`, com os três casos, e `src/Utils/placaDeVideo.test.ts`.
- [x] 1.3 Usar as ondas em `src/Components/layout.tsx` e manter a aurora em `TelaCentral`. Verificação: `src/Components/FundoAurora.test.tsx` e `src/test/animacoesNasTelas.test.ts`.
- [x] 1.4 Rodapé em branco. Verificação: `src/Components/layout.test.tsx`.

## 2. Conferência geral

- [x] 2.1 Testes, lint, build e Lighthouse no CI, sem baixar nenhuma nota.
- [x] 2.2 WAVE com 0 erros, 0 de contraste e 0 alertas nas telas com menu, nos modos claro e escuro, com as ondas ligadas. Resultado: 0, 0 e 0 nas 6 telas. Branco sobre o ponto mais claro das ondas: 7,7 no claro e 8,9 no escuro.
- [x] 2.3 Conferência em aparelho de verdade antes do merge: pedida ao Cauã, que liberou o merge em 26/12/2026. Os quadros por segundo não foram registrados.
