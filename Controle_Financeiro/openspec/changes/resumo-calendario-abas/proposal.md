# Proposal

## Why

O Resumo virou uma página longa com três cards grandes (Evolução financeira, Últimas transações e Fatura do mês) e o menu do topo repete destinos que só fazem sentido a partir do Resumo. O Cauã aprovou o mockup `prints/mockups/7-calendario-com-abas.png`: um Resumo com abas e, na aba inicial, um calendário do mês que mostra em que dia cada lançamento aconteceu.

## What Changes

- O cabeçalho escuro passa a ter só o logo, "Categorias" e "Sair" (computador e celular). **BREAKING** para quem usava o menu: Transações e Cartões passam a ser abertos pelas abas do Resumo ("Gerenciar transações →" e "Gerenciar cartões →"); as rotas `/transacao` e `/cartao` continuam existindo.
- O Resumo ganha uma barra branca com abas à esquerda ("Visão geral", "Evolução", "Transações", "Cartões · R$ total da fatura") e, à direita, o seletor de mês, o filtro de tipo e "Limpar". A aba ativa fica na URL (`?aba=`).
- "Visão geral": faixa de totais (Receitas, Despesas com % da receita, Investimentos e Saldo final em bloco escuro), calendário do mês com os lançamentos de cada dia como etiquetas coloridas (no máximo 2 e "+N"), chips de filtro, dia selecionado com a lista do dia, dia de hoje marcado; ao lado, mini gráfico de evolução (3m/6m/12m), resumo da fatura do mês e as 4 últimas transações.
- "Evolução": o gráfico Evolução financeira atual na largura toda, com o clique no mês que muda o Período.
- No mini card "Evolução · 6 meses" da Visão geral (pedido do Cauã) e também na aba "Evolução", clicar (ou tocar, ou Enter/Espaço) num mês abre uma caixinha dentro do card com Receitas, Despesas, Investimentos e % da receita gasto daquele mês, no celular e no computador; ela substitui a linha de texto abaixo do gráfico e fecha com o botão de fechar, Esc ou clique fora (escolha do Cauã).
- Ajustes da conferência no celular (pedido do Cauã, 21/12/2026): área de toque de pelo menos 40px nos botões e links pequenos, mini gráfico de Evolução sem rolagem a 360px, rótulos do eixo de valores numa linha só e "Novembro de 2026" sem "De" no título da Fatura.
- Setinhas ‹ › dos dois lados do seletor de mês (Período e Mês da fatura) para ir rapidamente ao mês anterior ou ao próximo (pedido do Cauã, 21/12/2026).
- "Transações": lista das transações do mês com o filtro de tipo e o botão "Gerenciar transações →".
- "Cartões": a seção Fatura do mês atual (gráfico por mês, seus cartões, extrato) e o botão "Gerenciar cartões →".
- Celular (< 768px): totais em grade 2x2, coluna lateral abaixo do calendário e calendário em lista por dia (só os dias com lançamento).
- Fora do escopo: back-end, endpoints, regras de cálculo dos totais e da fatura.

## Capabilities

### New Capabilities
- `resumo-calendario-abas`: abas do Resumo, calendário de lançamentos do mês, faixa de totais e coluna lateral.

### Modified Capabilities
- `identidade-visual`: os destinos do menu (computador e celular) passam a ser Categorias e Sair, além do logo que leva ao Resumo.

## Impact

- Front-end apenas: `src/Components/layout.tsx`, `src/Pages/index.tsx` e componentes novos em `src/Components/` (abas, calendário, faixa de totais, mini evolução, resumo da fatura, cards de Evolução e Fatura extraídos) e `src/Utils/calendario.ts`.
- A regra de layout do Resumo da change `revisao-layout-cards` (Evolução e Últimas lado a lado com a Fatura embaixo) é substituída pelas abas.
- Testes Vitest novos e atualização dos testes do Resumo e do layout.
- Nenhuma mudança no back-end, na API ou em dependências.
