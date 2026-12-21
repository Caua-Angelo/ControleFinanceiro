# Proposal

## Why

Com a identidade Octapod aplicada, as telas ficaram com a mesma cor, mas não com o mesmo desenho: cada tela tem uma largura, um tipo de card, um tamanho de título e um estilo de botão. No celular (~390px) há valores em reais quebrados no meio ("R$ 7.70" / "0,00") e nomes de cartão partidos no meio da palavra. A revisão foi feita abrindo cada tela no `localhost:5173` com dados de exemplo, a 1440px e a 390px.

## What Changes

- Todas as telas logadas passam a usar a mesma largura máxima de conteúdo, 1600px, com pouco respiro lateral (decisão do Cauã: com 1280px a tela ficou espremida no meio, com muito espaço livre dos lados).
- Um único modelo de card de seção (fundo branco, borda, cantos, espaçamento interno e cabeçalho com sobretítulo, título, descrição e ações) usado no Resumo, Transações, Cartões e Categorias. Cartões e Categorias deixam o card cinza (`espuma`) com título grande.
- Valores em reais nunca quebram no meio. No Resumo, os quatro indicadores (Receitas, Despesas, Investimentos, Saldo final) ficam um por linha no celular, dois por linha em telas médias e quatro no computador. O total da fatura também deixa de quebrar.
- Nomes longos (cartão, transação) não ficam escondidos sem jeito de ler: quebram entre palavras ou são cortados com reticências e mostram o nome completo ao passar o mouse.
- No Resumo, no computador, Evolução financeira e Últimas transações ficam lado a lado, cada uma com metade da largura e a mesma altura (a lista rola dentro do card); abaixo, Fatura do mês ocupa a largura toda, com o conteúdo em duas colunas. No celular tudo fica empilhado (decisão do Cauã: o gráfico não precisa ocupar a tela toda). O gráfico Evolução financeira deixa de mostrar o Saldo acumulado e passa a ter uma coluna só por mês para receita e despesa: a altura é a receita e o vermelho cobre, a partir da base, só a parte dela que foi gasta; investimento fica numa barra azul ao lado, com a mesma largura da coluna (decisão do Cauã). As colunas ficam mais juntas e o gráfico, mais baixo no computador. Clicar num mês de um dos dois gráficos (Evolução financeira e Fatura total por mês) mostra os dados daquele mês: no primeiro escolhe o mês no Período, no segundo o Mês da fatura (pedido do Cauã). No celular, os gráficos ficam mais altos, com valores curtos no eixo ("R$ 1,5 mil"), eixo de valores fixo, legenda fora do gráfico e rolagem horizontal quando há muitos meses, em vez de barras espremidas (pedido do Cauã). O "Mês da fatura" passa a usar o mesmo seletor de mês do topo, no lugar do campo de data do navegador.
- Na lista de Transações, as linhas ficam com a mesma altura: o nome do cartão é cortado com reticências em vez de quebrar em três linhas.
- Cartões: no celular, a imagem fica acima do nome em vez de ao lado; cartão sem imagem mostra o mesmo ícone de cartão usado no Resumo, em vez do texto alternativo quebrado.
- Cada tipo de card ganha identidade própria só com as cores da paleta: indicadores com fundo levemente tingido e faixa da própria cor, selo de ícone no cabeçalho de cada card, faixa roxa no topo dos formulários de cadastro, linhas de Últimas transações em `espuma` e sombra mais forte para separar o card do fundo (pedido do Cauã: "tudo parece a mesma coisa").
- Botões de ação das listas (Editar, Excluir, Ver parcelas) com o mesmo tamanho e estilo nas quatro telas: contorno e fundo branco, roxo para Editar e vermelho para Excluir (decisão do Cauã). O roxo cheio fica só para a ação principal de cada tela.
- Fora do escopo: login e cadastro (já estão proporcionais nas duas larguras), regras de negócio, quantidade de itens por página e textos.

## Capabilities

### New Capabilities
- `layout-telas`: regras de largura, cards, valores, nomes longos e botões de ação que as telas logadas seguem no computador e no celular.

### Modified Capabilities
- `resumo-filtro-mensal`: o mês do Período e o Mês da fatura também podem ser escolhidos clicando num mês dos gráficos do Resumo.

## Impact

- Front-end apenas: `src/Pages/index.tsx`, `src/Pages/Transacao.tsx`, `src/Pages/Cartao.tsx`, `src/Pages/Categoria.tsx`, `src/Components/Button.tsx` e componentes novos de layout em `src/Components/`.
- Testes Vitest novos para os componentes de layout e para cada tela alterada.
- Nenhuma mudança no back-end, na API ou em dependências.
