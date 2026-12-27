# Tasks

## 1. Contas

- [x] 1.1 Calcular a projeção, com variação, tempo e reinvestimento, e quanto já está investido. Verificação: `src/Utils/projecao.test.ts`.
- [x] 1.2 Guardar as escolhas da simulação por conta e apagar na exclusão da conta. Verificação: `src/Utils/simulacao.test.ts` e `src/Pages/Perfil.test.tsx`.

## 2. Aba Investimentos

- [x] 2.1 Criar a aba, com nomes curtos no celular e o filtro de meses. Verificação: `src/Pages/index.abas.test.tsx` e `src/Utils/resumo.test.ts`.
- [x] 2.2 Mostrar os proventos na área arrastável, com teclado, leitor de tela e olhinho. Verificação: `src/Components/ProventosEmArea.test.tsx`.
- [x] 2.3 Mostrar a projeção com os campos da simulação. Verificação: `src/Components/ProjecaoDeDividendos.test.tsx`.
- [x] 2.4 Levar "No que você investe" para a aba nova e tirar os proventos da Análise. Verificação: `src/Components/AbaInvestimentos.test.tsx` e `src/Components/AnaliseGastos.test.tsx`.
- [x] 2.5 Atualizar a política de privacidade. Verificação: `src/Pages/PrivacidadePage.test.tsx`.

## 3. Conferência

- [x] 3.1 Medir a aba no Lighthouse e conferir os nomes dos meses. Verificação: `ferramentas/lighthouse/sobreposicao.test.ts`.
- [x] 3.2 Atualizar o `README.md`. Verificação: `ferramentas/readme.test.ts`.
- [x] 3.3 Rodar lint, testes, build e Lighthouse, e passar o WAVE nas abas Análise e Investimentos, nos modos claro e escuro.
