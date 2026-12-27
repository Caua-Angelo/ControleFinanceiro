# Tasks

## 1. Análise

- [x] 1.1 Pôr cada número em cima da bolinha, sem cobrir vizinhos. Verificação: `src/Utils/rotulosDasCurvas.test.ts` e `src/Components/CurvasDaAnalise.test.tsx`.
- [x] 1.2 Pintar o ícone com a cor da fatia. Verificação: `src/Components/AnaliseGastos.test.tsx` e `src/theme/contraste.test.ts`.
- [x] 1.3 Mostrar no centro da rosca a fatia apontada. Verificação: `src/Components/Rosca.test.tsx` e `src/Components/AnaliseGastos.test.tsx`.

## 2. Cartões

- [x] 2.1 Tirar o retângulo do gráfico "Fatura total por mês". Verificação: `src/Pages/index.grafico.test.tsx`.

## 3. Conferência em navegador de verdade

- [x] 3.1 Reprovar o CI se houver número sobreposto. Verificação: `ferramentas/lighthouse/sobreposicao.test.ts` e `ferramentas/lighthouse/apiFicticia.test.ts`; a checagem reprova o gráfico antigo.
- [x] 3.2 Rodar lint, testes, build e Lighthouse, e passar o WAVE na Análise e nos Cartões, nos modos claro e escuro.
