# Tasks

Resultado da aplicação (20/12/2026, terceira rodada, com os pedidos do Cauã sobre gráficos, cards e clique no mês): 182 testes Vitest em 30 arquivos passando, `npm run lint` e `npm run build` sem erros. Conferido no localhost a 1440px e 390px com dados de exemplo só no navegador. Ajuste feito durante a aplicação: o cabeçalho do `CardSecao` usa `flex-wrap` (as ações descem para a linha de baixo quando não cabem), porque com `sm:flex-row` o título "Fatura do mês" quebrava em duas linhas na coluna estreita.

## 1. Componentes de layout

- [x] 1.1 Criar `src/Components/Pagina.tsx` com a largura e o respiro do design (decisão 1). Verificar com `src/Components/Pagina.test.tsx`: o elemento raiz tem `max-w-400` (1600px), `mx-auto` e `w-full`, e renderiza os filhos.
- [x] 1.2 Criar `src/Components/CardSecao.tsx` com `sobretitulo`, `titulo`, `descricao`, `acoes` e `variante` (decisão 2). Verificar com `src/Components/CardSecao.test.tsx`: o título é um `heading` de nível 2, sobretítulo e descrição só aparecem quando passados, as ações aparecem no cabeçalho e a variante padrão tem `bg-white` e `border-borda`.
- [x] 1.3 Extrair o SVG do cartão de `index.tsx:980-990` para `src/Components/IconeCartao.tsx` e usá-lo no seletor do Resumo. Verificar com `src/Components/IconeCartao.test.tsx` (renderiza um `svg` com `aria-hidden`) e com `src/Pages/index.test.tsx` passando sem mudança.
- [x] 1.4 Adicionar as variantes `acao` e `acaoPerigo` ao `Button`, com contorno e fundo branco e ícone SVG opcional (decisão 8). Verificar com `src/Components/Button.test.tsx`: as duas variantes têm `h-9`, `rounded-lg` e `bg-white`, `acao` tem `border-tinta` e `text-tinta`, `acaoPerigo` tem `border-despesa` e `text-despesa`, nenhuma das duas tem `bg-tinta` ou `bg-despesa` e nenhuma renderiza `pencil.png` ou `trash.png`.

## 2. Resumo

- [x] 2.1 Envolver o Resumo em `Pagina` e trocar as seções por `CardSecao`, com a Fatura do mês em `variante="escura"`. Verificar com `src/Pages/index.test.tsx`: os títulos "Resumo financeiro", "Evolução financeira", "Últimas transações" e "Fatura do mês" continuam aparecendo como `heading`, e o conteúdo está dentro de um elemento com `max-w-400` (1600px).
- [x] 2.2 Indicadores em `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` e valores com `whitespace-nowrap` (decisão 3). Verificar com `src/Pages/index.test.tsx`: o valor de Receitas, Despesas, Investimentos e Saldo final tem `whitespace-nowrap` e não tem `wrap-break-word`, e a grade tem `grid-cols-1`.
- [x] 2.3 Total da fatura com `whitespace-nowrap` e empilhado abaixo de `sm` (decisão 3). Verificar com `src/Pages/index.test.tsx`: o valor do total tem `whitespace-nowrap`.
- [x] 2.4 No computador, Evolução financeira e Últimas transações lado a lado (`lg:grid-cols-2 items-stretch`), Fatura do mês embaixo na largura toda com o conteúdo em duas colunas; lista de Últimas rolando dentro do card (decisões 5 e 13). Verificar com `src/Pages/index.test.tsx`: `colunas-resumo` tem `items-stretch` e `lg:grid-cols-2`, contém Evolução e Últimas e não contém Fatura; a lista tem `lg:absolute lg:inset-0 lg:overflow-y-auto`; o conteúdo da fatura tem `lg:grid-cols-2`.
- [x] 2.5 Trocar o `<input type="month">` do Mês da fatura pelo `MonthPicker` (decisão 6). Verificar com `src/Pages/index.test.tsx`: escolher um mês no seletor do Mês da fatura muda o total mostrado para o daquele mês, e não existe mais `input[type=month]` na tela.
- [x] 2.6 Seletor "Seus cartões" em uma coluna, com `truncate` e `title` no nome (decisão 4). Verificar com `src/Pages/index.test.tsx`: o nome do cartão tem o atributo `title` com o nome completo.
- [x] 2.7 Tirar o Saldo acumulado do gráfico Evolução financeira, da legenda, da dica e o cálculo sem uso (decisão 9). Verificar com `src/Components/CustomTooltip.test.tsx` (a dica mostra Receitas e não mostra "Saldo acumulado") e `src/Pages/index.test.tsx` (a legenda do gráfico não tem "Saldo acumulado").
- [x] 2.10 Evolução financeira com uma coluna por mês para receita e despesa: altura da receita, vermelho só na parte gasta, investimento em barra azul fina ao lado; dica com Investimentos e "% da receita gasto" (decisão 11). Verificar com `src/Utils/barraReceita.test.ts` (60%, despesa maior que a receita, mês sem receita, mês sem despesa), `src/Components/CustomTooltip.test.tsx` (mostra "60%", vermelho acima de 100%, "—" sem receita) e `src/Pages/index.test.tsx` (legenda com Receitas, Despesas e Investimentos fora da rolagem).
- [x] 2.11 Barra de investimento com a mesma largura da coluna de receita e despesa; colunas mais juntas e gráfico 25% mais baixo no computador (decisão 12). Verificar com `src/Pages/index.grafico.test.tsx` (com o gráfico desenhado, as três barras de um mês têm a mesma largura, até `LARGURA_MAXIMA_BARRA`) e `src/Pages/index.test.tsx` (`h-72 sm:h-48` no gráfico e no eixo; área centralizada com largura máxima que cresce com 12 meses).
- [x] 2.12 Cards com identidade própria (decisão 14). Verificar com `src/Components/CardSecao.test.tsx` (selo, variante `formulario`, sombra), `src/Components/IconesSecao.test.tsx`, `src/theme/contraste.test.ts` (indicadores tingidos, cores sobre `espuma`, branco sobre as cores cheias) e `src/Pages/index.test.tsx`, `Transacao.test.tsx`, `Categoria.test.tsx`, `Cartao.test.tsx` (indicadores tingidos, selos, formulário com faixa, linhas em `espuma`).
- [x] 2.13 Clicar num mês dos dois gráficos escolhe o mês (decisão 15). Verificar com `src/Pages/index.grafico.test.tsx` (clique do mouse na coluna de novembro muda o Período), `src/Pages/index.test.tsx` (Enter no botão de novembro muda Período e fatura e mostra os dados abaixo do gráfico; abril/2027 sem lançamento desabilitado; Espaço em janeiro/2027 do planejamento muda só o Mês da fatura), `src/Components/MesesDoGrafico.test.tsx`, `src/Utils/opacidadeDoMes` (no mesmo arquivo), `src/Utils/colunaClicada.test.ts`, `src/Utils/rolagemDoMes.test.ts` e `src/Utils/useTelaPequena.test.ts`.
- [x] 2.8 Gráficos legíveis no celular (decisão 10): rótulo curto no eixo, mais altura, legenda fora da rolagem, eixo de valores fixo e rolagem horizontal com largura mínima por mês. Verificar com `src/Utils/eixoMoeda.test.ts` ("R$ 350", "R$ 1,5 mil", "R$ 12 mil", negativos) e `src/Pages/index.test.tsx`: gráfico com `h-72 sm:h-64`, legenda fora da rolagem, eixo fora da rolagem, contêiner com `overflow-x-auto` e largura mínima maior com 12 meses do que com 6.
- [x] 2.9 Conferir o Resumo no localhost a 1440px e a 390px (complemento manual): nenhum valor quebrado, os dois cards de baixo com a mesma altura, gráficos legíveis no celular. Prints em `C:\ControleFinanceiro\prints\`.

## 3. Transações

- [x] 3.1 Envolver Transações em `Pagina` e trocar "Adicionar transação" e "Suas transações" por `CardSecao`. Verificar com `src/Pages/Transacao.test.tsx`: os dois títulos aparecem como `heading` de nível 2 e o conteúdo está dentro de um elemento com `max-w-400` (1600px).
- [x] 3.2 Coluna do cartão com `truncate` e `title` na lista do computador (decisão 4). Verificar com `src/Pages/Transacao.test.tsx`: a célula do cartão de uma transação num cartão de nome longo tem `truncate` e `title` com o nome completo.
- [x] 3.3 Trocar Editar/Excluir das transações e Editar compra/Ver parcelas/Excluir compra pelas variantes `acao`/`acaoPerigo`. Verificar com `src/Pages/Transacao.test.tsx`: os botões "Editar" e "Ver parcelas" têm a classe da variante `acao` e "Excluir" a da `acaoPerigo`, e "Editar compra" continua desabilitado numa compra com parcela paga.
- [x] 3.4 Conferir Transações no localhost a 1440px e a 390px (complemento manual).

## 4. Cartões

- [x] 4.1 Envolver Cartões em `Pagina` e trocar a seção cinza por `CardSecao`, com "+ Novo cartão" nas ações. Verificar com `src/Pages/Cartao.test.tsx`: "Cartões" aparece como `heading` e a seção não tem mais `bg-espuma`.
- [x] 4.2 Mostrar `IconeCartao` quando o cartão não tem imagem e empilhar imagem e nome no celular (decisão 7). Verificar com `src/Pages/Cartao.test.tsx`: um cartão com `imagem: null` não renderiza `img` e mostra o ícone, e o `article` tem `flex-col` e `sm:flex-row`.
- [x] 4.3 Nome do cartão com a largura toda do card no celular, sem partir palavras (decisão 4). Verificar com `src/Pages/Cartao.test.tsx`: o bloco de imagem e nome tem `flex-col` e `sm:flex-row` (teste "empilha imagem e nome no celular").
- [x] 4.4 Editar/Excluir com as variantes `acao`/`acaoPerigo`. Verificar com `src/Pages/Cartao.test.tsx`: os botões têm as classes das variantes.
- [x] 4.5 Conferir Cartões no localhost a 1440px e a 390px (complemento manual).

## 5. Categorias

- [x] 5.1 Envolver Categorias em `Pagina` e trocar os dois cards cinza por `CardSecao` ("Adicionar Nova Categoria" e "Lista de Categorias", com os mesmos textos de hoje). Verificar com `src/Pages/Categoria.test.tsx`: os dois títulos aparecem como `heading` de nível 2, sem `text-3xl` e sem `bg-espuma` na seção.
- [x] 5.2 Editar/Excluir com as variantes `acao`/`acaoPerigo`. Verificar com `src/Pages/Categoria.test.tsx`: os botões têm as classes das variantes e o botão "Criar Categoria" continua com `bg-tinta`.
- [x] 5.3 Conferir Categorias no localhost a 1440px e a 390px (complemento manual).

## 6. Limpeza e integração

- [x] 6.1 Remover as variantes `edit` e `delete` do `Button` e as imagens `pencil.png` e `trash.png` se não forem mais usadas. Verificar com `src/Components/Button.test.tsx` e com `grep` sem resultados para `variant="edit"`, `variant="delete"`, `pencil.png` e `trash.png` em `src/`.
- [x] 6.2 Rodar `npm test`, `npm run lint` e `npm run build` no front sem erros.

## Workflow follow-up

- Arquivar a change no OpenSpec depois do merge na main.
