# Tasks

## 1. Peças novas

- [ ] 1.1 Criar os ícones das 20 categorias de gasto e das 6 de investimento, com um ícone padrão para nome desconhecido. Verificação: `Components/IconeCategoria.test.tsx`.
- [ ] 1.2 Criar a rosca, que recebe partes e cores. Verificação: `Components/Rosca.test.tsx` (fatias proporcionais, uma parte só, valores escondidos).
- [ ] 1.3 Criar as curvas de gastos e investimentos, com os valores de cada mês também em texto para leitor de tela. Verificação: `Components/CurvasDaAnalise.test.tsx` (3, 6 e 12 meses, um mês só, tudo zerado, valores escondidos).

## 2. Página

- [ ] 2.1 Montar o painel do topo em `Components/AnaliseGastos.tsx` e tirar de `Utils/analise.ts` o que deixou de ser usado. Verificação: `Components/AnaliseGastos.test.tsx` e `Utils/analise.test.ts`.
- [ ] 2.2 Trocar "No que você gasta" pela rosca com a lista, mantendo a janela da categoria e abrindo as demais em "Outras". Verificação: `Components/AnaliseGastos.test.tsx`.
- [ ] 2.3 Mostrar a imagem de cada cartão em "Como você paga", com o ícone padrão para cartão sem imagem e o desenho de dinheiro em "Sem cartão". Verificação: `Components/AnaliseGastos.test.tsx`.
- [ ] 2.4 Refazer "No que você investe", "O que mudou" e "Gastos que se repetem". Verificação: `Components/AnaliseGastos.test.tsx`.
- [ ] 2.5 Escrever "média" e o período só nos blocos que mostram média, com o número de meses usados na conta. Verificação: `Components/AnaliseGastos.test.tsx`.

## 3. Conferência

- [ ] 3.1 Rodar lint, testes, build e Lighthouse sem erros. Conferir em 390px e no computador, nos modos claro e escuro, e passar o WAVE com 0 erros, 0 contraste e 0 alertas (complemento dos testes acima).
