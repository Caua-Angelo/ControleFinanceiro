# Proposal

## Why

O Cauã não gosta dos gráficos em colunas da aba Análise e acha a página cansativa: quase todo card é um texto com uma barrinha embaixo. Ele viu três prévias da página inteira e escolheu a "1. Curvas e rosca". Também pediu a imagem do cartão em "Como você paga".

## What Changes

- **Topo:** um painel escuro com a média de gastos em destaque, as médias de receita, investimento e sobra, e duas curvas mês a mês, gastos e investimentos. Substitui o card "Seu mês típico" e os dois gráficos em colunas.
- **No que você gasta:** uma rosca com as maiores categorias (a partir da 7ª, as 5 maiores e "Outras"), ao lado da lista com ícone, nome e média por mês. Clicar numa categoria continua abrindo os gastos dela. "Outras" abre a lista das demais.
- **Como você paga:** a imagem de cada cartão com a porcentagem. "Sem cartão" ganha um desenho de dinheiro.
- **No que você investe:** uma rosca com as categorias e os 3 ativos com mais dinheiro.
- **O que mudou:** quatro quadros com ícone, seta e valor, no lugar da lista.
- **Gastos que se repetem:** etiquetas com nome e média, no lugar da lista.
- **Palavra "média":** aparece só onde o número é média, com o período ("últimos 6 meses") no topo e em "No que você gasta". Totais e porcentagens ficam sem ela.
- **Sai da tela, para ter menos texto:** a comparação com o período anterior, a % da receita, o mês mais caro e o mais barato, em quantos meses houve investimento, o 4º e o 5º ativo e a 5ª mudança.

As contas não mudam: os números continuam vindo de `Utils/analise.ts`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `analise-habitos`: nova apresentação de todos os blocos da aba.

## Impact

- **Front-End** (`Front-End/Controle_Financeiro/src`): `Components/AnaliseGastos.tsx`, componentes novos para a curva, a rosca e os ícones das categorias, e `Utils/analise.ts`, sem o cálculo do período anterior.
- **Back-End, banco e pacotes:** nenhum. Não há script para rodar.
- **Qualidade:** Lighthouse e jsx-a11y no CI, e WAVE sem erros, contraste ou alertas nos modos claro e escuro.
