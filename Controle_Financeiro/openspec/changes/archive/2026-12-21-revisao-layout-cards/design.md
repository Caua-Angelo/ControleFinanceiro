# Design

## Context

Levantamento feito em 20/12/2026 abrindo `http://localhost:5173` no navegador a 1440px e a 390px, com as respostas da API trocadas por dados de exemplo no próprio navegador (nenhum arquivo do projeto alterado). Login e cadastro foram vistos sem dados. O que foi encontrado, com arquivo e linha na branch `feature/revisao-layout-cards`:

| Tela | Problema | Onde |
|---|---|---|
| Todas | Cada tela tem uma largura: Resumo até 1600px (`max-w-400`), Transações 1280px (`max-w-7xl`), Cartões e Categorias 1024px (`max-w-5xl`). A 1440px as bordas mudam de lugar ao trocar de tela. | `index.tsx:634`, `Transacao.tsx:767`, `Cartao.tsx:182`, `Categoria.tsx:142` e `:193` |
| Todas | Dois desenhos de card: branco `rounded-2xl border-borda` com sobretítulo (Resumo, Transações) e cinza `bg-espuma rounded-lg` com sombra própria e título `text-3xl` (Cartões, Categorias). | `Cartao.tsx:182-185`, `Categoria.tsx:142-143` e `:193-194` |
| Resumo | No celular os indicadores ficam dois por linha e o valor quebra no meio ("R$ 7.70" / "0,00"), por causa do `grid-cols-2` com `wrap-break-word`. | `index.tsx:677`, `:682`, `:689`, `:696`, `:704` |
| Resumo | No celular o total da fatura quebra ("R$ 464," / "00") e o rótulo ocupa quatro linhas ao lado do texto "2 lançamentos". | `index.tsx:907-914` |
| Resumo | A coluna da Fatura do mês estica até a altura das Últimas transações e deixa um bloco branco vazio no fim. | `index.tsx:715` (`items-stretch`) |
| Resumo | "Mês da fatura" usa o `<input type="month">` do navegador, diferente do seletor de Período logo acima. | `index.tsx:887-893` |
| Resumo | Seletor "Seus cartões": em duas colunas, nome do cartão cortado ("Cartão Itaú Perso...") sem jeito de ler o nome todo. | `index.tsx:956`, `:996` (`truncate`) |
| Transações | A linha de um cartão de nome longo fica com três linhas e mais alta que as outras. | `Transacao.tsx:1128` (coluna do cartão em `grid-cols-[2fr_1fr_1fr_1fr_1fr_180px]`) |
| Transações | Botões Editar/Excluir com ícone em png e cores cheias; nas parceladas, botões de outro tamanho (Editar compra, Ver parcelas, Excluir compra). O "Editar compra" claro é o estado desabilitado (compra com parcela paga), não é defeito. | `Transacao.tsx:1143`, `:1184`, `:1290-1310` |
| Cartões | No celular a imagem (`w-32 h-20`) fica ao lado do nome e o nome quebra no meio da palavra ("Personnali/té"). | `Cartao.tsx:210-226` |
| Cartões | Cartão sem imagem mostra o texto alternativo cortado dentro da caixa, porque `obterImagem` devolve `undefined` e o `onError` não dispara. | `Cartao.tsx:56-58`, `:214-221` |
| Cartões | Editar/Excluir com borda e sem ícone, diferente das outras telas. | `Cartao.tsx:232-248` |
| Categorias | Títulos `text-3xl` (no celular "Adicionar Nova Categoria" ocupa duas linhas grandes) e sombra que cresce ao passar o mouse no card inteiro. | `Categoria.tsx:142-143`, `:193-194` |
| Login e cadastro | Proporcionais nas duas larguras. Sem mudança. | — |

## Goals / Non-Goals

**Goals:**
- Um lugar só para largura da página e desenho do card, para a próxima tela nascer igual.
- Testes Vitest que conferem as classes de layout, já que o jsdom não mede tamanho de tela.

**Non-Goals:**
- Mudar regras de negócio, textos, itens por página ou o gráfico em si.
- Teste visual automático (Playwright ou screenshot); fica a conferência manual como complemento.

## Decisions

### 1. Componente `Pagina` para largura e respiro
`src/Components/Pagina.tsx` envolve o conteúdo de cada tela logada com `mx-auto w-full max-w-400 space-y-4 px-0 pb-6 lg:px-2` (1600px). Decidido pelo Cauã em 20/12/2026: a primeira versão, com 1280px, ficou espremida no meio e com muito espaço livre dos lados; com 1600px e pouco respiro, a 1440px o conteúdo ocupa quase a tela toda. Todas as telas continuam com a mesma largura.
Alternativa: deixar no `layout.tsx` para todas as rotas. Descartada porque o Resumo hoje tem um `<main>` próprio com fundo, e mover o respiro para o layout mexe também no rodapé e no cabeçalho.

### 2. Componente `CardSecao` para o card padrão
`src/Components/CardSecao.tsx` com props `sobretitulo?`, `titulo`, `descricao?`, `acoes?` e `children`. Desenho: `rounded-2xl border border-borda bg-white p-4 shadow-sm sm:p-6`; sobretítulo `text-[11px] font-bold uppercase tracking-[0.16em] text-tinta`; título `text-xl font-bold tracking-tight text-abismo sm:text-2xl` (um `h2`); ações à direita no computador e abaixo do título no celular. A Fatura do mês mantém o cabeçalho escuro, passado por uma prop `variante="escura"`.
Alternativa: só padronizar as classes tela a tela. Descartada: é o que levou às diferenças de hoje.

### 3. Valores em reais com `whitespace-nowrap`
Os valores dos indicadores e do total da fatura trocam `wrap-break-word` por `whitespace-nowrap tabular-nums`. A grade dos indicadores passa a `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`. O bloco do total da fatura empilha rótulo, valor e "N lançamentos" abaixo de `sm`.

### 4. Nomes longos
Na lista de cartões, o nome passa a ter a largura toda do card no celular (imagem em cima, decisão 7); assim ele quebra entre palavras. O `wrap-break-word` fica só para uma palavra maior que o card inteiro (no Tailwind 4 ele é o substituto de `break-words`). Onde o espaço é de uma linha (coluna do cartão em Transações e seletor "Seus cartões" no Resumo), o nome fica com `truncate` e `title={nome}`. O seletor "Seus cartões" passa a uma coluna na coluna da direita do Resumo, que é estreita.

### 5. Linha de baixo do Resumo com a mesma altura
Decidido pelo Cauã em 20/12/2026, depois de ver a primeira versão (Últimas transações larga demais para o que mostra e cards de alturas diferentes). Evolução financeira sai da coluna e ocupa a largura toda. Abaixo, uma grade `xl:grid-cols-12 items-stretch` com Últimas transações em `xl:col-span-5` e Fatura do mês em `xl:col-span-7`. O conteúdo da fatura vira duas colunas a partir de `lg` (à esquerda total, gráfico de planejamento e seus cartões; à direita o extrato), para a fatura ficar mais baixa. Quem define a altura da linha é a fatura: a lista de Últimas transações fica, no computador, num contêiner `xl:relative xl:flex-1 xl:min-h-80` com o conteúdo em `xl:absolute xl:inset-0 xl:overflow-y-auto`, então ela ocupa exatamente a altura da fatura e rola quando passa dela. O `CardSecao` passou a ser `flex flex-col` para os dois cards esticarem na linha.
Alternativa: `items-start` (primeira versão). Descartada: deixava os dois cards com alturas diferentes.

### 9. Gráfico de evolução sem saldo acumulado
Pedido do Cauã. Saem a linha "Saldo acumulado", o item da legenda, a linha da dica (`CustomTooltip`) e o cálculo de `saldoAcumulado` em `dadosPorMes`, que ficou sem uso.

### 11. Receita e despesa na mesma coluna
Pedido do Cauã: uma coluna só por mês para receita e despesa, com o vermelho cobrindo só o % gasto. Implementado com duas `Bar` empilhadas no mesmo `stackId`: embaixo `gasto` (= despesa, vermelho) e em cima `sobra` (= receita − despesa, nunca negativa, verde). O resultado é igual a sobrepor a despesa à receita: a coluna tem a altura da receita e o vermelho vai da base até o valor da despesa; se a despesa passa da receita, a sobra é zero e a coluna fica toda vermelha, na altura da despesa. A conta fica em `src/Utils/barraReceita.ts` (`partesDaBarra`), que também devolve o % gasto (null sem receita). Investimento continua numa `Bar` azul própria com `maxBarSize` menor. A dica (`CustomTooltip`) mostra Receitas, Despesas, Investimentos e "% da receita gasto" ("—" sem receita), vermelho quando passa de 100%.
Alternativa: duas barras sobrepostas com `barGap` negativo. Descartada: depende da largura calculada pelo Recharts e desalinha quando há a barra de investimento ao lado; o empilhamento dá o mesmo desenho sem esse risco.

### 10. Gráficos no celular
Pedido do Cauã ("no mobile fica muito ruim para ver os gráficos"). Eixo de valores com rótulo curto (`src/Utils/eixoMoeda.ts`: "R$ 350", "R$ 1,5 mil", "R$ 12 mil") e largura menor; rótulos de mês com `minTickGap` e `interval="preserveStartEnd"`; gráfico de evolução com `h-72` no celular e `sm:h-64` acima, e o de planejamento com `h-44`/`sm:h-40`. O gráfico rola na horizontal dentro do card: cada mês tem largura mínima (56px na evolução, 28px no planejamento) e, quando não cabe, o contêiner `overflow-x-auto` rola em vez de espremer as barras; a rolagem começa no fim, nos meses mais recentes. Para o eixo de valores não sumir na rolagem, a evolução desenha o eixo num segundo gráfico estreito, fixo à esquerda e fora da rolagem, com as barras transparentes para usar a mesma escala. A legenda virou HTML fora da rolagem, para aparecer inteira.
Alternativa: esconder o eixo de valores no celular. Descartada: sem eixo não dá para ler a ordem de grandeza sem tocar em cada barra.

### 12. Investimento com a largura da coluna e colunas mais juntas
Pedidos do Cauã ("deixa igual a largura das colunas"; "junta um pouco mais as colunas, ela não precisa ocupar tanto espaço"). As três `Bar` usam o mesmo `maxBarSize` (`LARGURA_MAXIMA_BARRA`, 40px, em `src/Utils/barraReceita.ts`), com `barGap={4}` e `barCategoryGap="12%"`. A área do gráfico tem largura máxima de 60px (eixo) + 96px por mês e fica centralizada (`mx-auto`), e a altura no computador caiu de `h-64` para `h-48` (25%). No celular continua `h-72`, com 46px mínimos por mês e rolagem.

### 13. Evolução e Últimas lado a lado; Fatura embaixo
Pedido do Cauã ("faz o gráfico de evolução financeira ocupar só metade da tela"); substitui a divisão 5/12 + 7/12 da decisão 5. A partir de `lg`, `colunas-resumo` é `lg:grid-cols-2 items-stretch` com Evolução financeira e Últimas transações; a lista de Últimas usa `lg:absolute lg:inset-0 lg:overflow-y-auto` dentro de um contêiner `lg:flex-1 lg:min-h-64`, então quem define a altura da linha é o card do gráfico. Fatura do mês fica sozinha na linha de baixo, com as duas colunas internas, e "Seus cartões" volta a ter dois por linha.

### 14. Cards com identidade própria
Pedido do Cauã ("diferencia um pouco mais os cards, tudo parecem a mesma coisa"), só com tokens da paleta. `CardSecao` ganhou `icone` (selo `bg-tinta/10 text-tinta`, ou `bg-white/10 text-espuma` no card escuro) e a variante `formulario` (faixa `border-t-4 border-t-tinta`), usada em "Adicionar transação" e "Adicionar Nova Categoria"; todos os cards passaram a `shadow-lg shadow-abismo/25`. Ícones em `src/Components/IconesSecao.tsx`. Indicadores do Resumo com `bg-<cor>/6`, `border-l-4 border-l-<cor>` e ícone branco sobre a cor cheia; o Saldo final continua `abismo`, com faixa `tinta`. Linhas de Últimas transações em `bg-espuma`. O tingido é 6% e não 10% porque `despesa` sobre `despesa/10` dá 4,37:1, abaixo do AA; com 6% dá 4,64:1. Os pares novos estão em `src/theme/contraste.test.ts`.

### 15. Clicar num mês dos gráficos
Pedido do Cauã ("quando eu clicar no gráfico em um mês específico, eu quero que o sistema me mostre os dados daquele mês, faça isso para os 2 gráficos"). O `onClick` do `BarChart` acha o mês pela posição do clique (`src/Utils/colunaClicada.ts`), porque o mês que o Recharts marca ao passar o mouse pode estar atrasado num toque ou clique rápido; sem tamanho medido (jsdom) usa o `activeIndex` do Recharts. Evolução financeira chama a mesma função do seletor de Período (que também muda o Mês da fatura) e ignora mês futuro sem lançamento; o gráfico de planejamento muda só o Mês da fatura. O mês escolhido fica com opacidade cheia e os outros com 0,4 (`Cell` com `fillOpacity`, `src/Utils/opacidadeDoMes.ts`). Para o teclado, `src/Components/MesesDoGrafico.tsx` põe um botão por mês ("Ver novembro de 2026", `aria-pressed`), escondido até receber foco. No celular a dica do Recharts ficava cortada dentro da rolagem: lá ela não aparece (`src/Utils/useTelaPequena.ts`), os dados do mês escolhido ficam numa linha abaixo do gráfico (em todas as larguras) e a rolagem centraliza o mês escolhido (`src/Utils/rolagemDoMes.ts`). O contorno de foco do navegador no SVG some no clique do mouse e continua no foco por teclado. O `testTimeout` do Vitest subiu para 15s, porque com todos os arquivos em paralelo os testes do Resumo passavam de 5s.
Alternativa: deixar o Recharts navegar pelo teclado com as setas (camada de acessibilidade dele). Descartada como única forma: não escolhe o mês, só move a dica.

### 6. Seletor de mês da fatura
Troca o `<input type="month">` pelo `MonthPicker` já usado no Período, com `permiteAnoSeguinte` (a fatura pode ser de meses futuros) e sem a opção "Todos os meses".

### 7. Imagem do cartão
`Cartao.tsx`: quando `obterImagem` não acha a imagem, renderiza o mesmo ícone de cartão do seletor do Resumo (`index.tsx:980-990`) em vez do `<img>`. O ícone vira o componente `IconeCartao` para não duplicar o SVG. No celular, o card empilha (`flex-col`) com a imagem em cima, em `h-16 w-24`.

### 8. Botões de ação
Decidido pelo Cauã em 20/12/2026: botões das listas com contorno e fundo branco; o preenchimento roxo cheio fica só para a ação principal de cada tela. Novas variantes no `Button`: `acao` (Editar, Editar compra, Ver parcelas: borda e texto `tinta`, fundo branco, hover `bg-tinta/5`, ícone opcional) e `acaoPerigo` (Excluir, Excluir compra: borda e texto `despesa`, fundo branco, hover `bg-despesa/5`), ambas `h-9 px-3 text-sm rounded-lg`. Os ícones em png (`pencil.png`, `trash.png`) saem dessas ações e entram ícones SVG do próprio componente, na cor do texto. As variantes `edit` e `delete` ficam até a última tela migrar e depois são removidas. O botão principal de criar (`primary`, roxo cheio) não muda.
Alternativa: manter Editar roxo cheio e Excluir vermelho cheio. Descartada pelo Cauã: compete com o botão principal de cada tela.

## Risks / Trade-offs

- [Mudança grande em `index.tsx` e `Transacao.tsx`, que têm mais de 1.000 linhas] → uma tela por grupo de tarefas, com `npm test` e conferência no localhost ao fim de cada grupo.
- [Testes de classe não provam que o layout ficou bom] → os testes conferem as classes que resolvem cada problema (por exemplo `whitespace-nowrap` no valor e `items-stretch` com `xl:col-span-5`/`xl:col-span-7` na linha de baixo), e cada grupo termina com conferência no navegador a 1440px e a 390px como complemento.
- [Formulários de Cartões e Categorias ficam largos a 1600px] → os campos continuam em grade de duas colunas; aceito pelo Cauã para as quatro telas terem as mesmas bordas.
- [Eixo fixo e gráfico rolável são dois gráficos] → os dois usam os mesmos dados, a mesma altura e as mesmas margens; se um dia mudar a margem de um, precisa mudar no outro.
