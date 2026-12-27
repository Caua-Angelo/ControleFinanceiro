# Tasks

## 1. Gráfico

- [ ] 1.1 Escolher o lado de cada número sem cobrir vizinhos e reservar o espaço acima dos meses. Verificação: `src/Utils/rotulosDasCurvas.test.ts` e `src/Components/CurvasDaAnalise.test.tsx`.

## 2. Conferência em navegador de verdade

- [ ] 2.1 Medir as posições na Análise e reprovar o CI se houver sobreposição, com meses zerados nos dados fictícios. Verificação: `ferramentas/lighthouse/sobreposicao.test.ts` e `ferramentas/lighthouse/apiFicticia.test.ts`; a checagem precisa reprovar o gráfico antigo.

## 3. Conferência final

- [ ] 3.1 Rodar lint, testes, build e Lighthouse, e passar o WAVE na Análise nos modos claro e escuro.
