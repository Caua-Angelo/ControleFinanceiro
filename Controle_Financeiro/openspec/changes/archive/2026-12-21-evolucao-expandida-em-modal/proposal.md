## Why

Desde que o mini card "Evolução · 6 meses" da Visão geral ganhou a dica ao passar o mouse, a aba "Evolução" mostra quase a mesma coisa que ele: os mesmos dados por mês, os mesmos períodos de 3, 6 e 12 meses e o mesmo clique para trocar o Período. O Cauã pediu para tirar a aba e, no lugar dela, abrir o gráfico grande num modal a partir do mini card. Com isso o Resumo fica com três abas, que cabem numa linha no celular.

## What Changes

- Sai a aba "Evolução" do Resumo. As abas passam a ser "Visão geral", "Transações" e "Cartões · R$ …". **BREAKING** para links salvos: `/?aba=evolucao` passa a abrir a Visão geral, porque aba desconhecida já cai nela.
- O cabeçalho do mini card "Evolução · N meses" ganha um botão de ícone "Expandir gráfico de evolução", com área de toque de 40px.
- O botão abre um modal com o gráfico Evolução financeira grande (eixo em reais e dica ao passar o mouse), com **período livre**, decisão do Cauã: "quero que o usuário tenha uma certa liberdade para escolher, pq ele pode querer ver de 3 anos atrás por exemplo, ou um período diferente".
  - Campos "De" e "Até" (mês e ano), com o seletor de mês que já existe.
  - Atalhos 3m, 6m, 12m, 24m e "Tudo".
  - O modal abre com os mesmos meses do mini card, mas o período dele é próprio e não muda o mini card. O mini card continua com 3m, 6m e 12m.
  - Com muitos meses, o gráfico rola na horizontal e abre nos meses mais recentes.
- Clicar num mês no modal troca o Período e abre a caixinha do mês, e o modal continua aberto (decisão do Cauã: "Modal fica aberto com a caixinha").
- O modal fecha pelo X, por Esc e por clique fora. O foco fica preso nele enquanto está aberto e volta ao botão de expandir quando fecha.
- No celular o modal ocupa a tela toda, e o gráfico de 12 meses rola na horizontal como hoje.

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

- `resumo-calendario-abas`:
  - as abas do Resumo passam a ser três;
  - o requisito das abas Evolução, Transações e Cartões passa a tratar só de Transações e Cartões;
  - entram os requisitos do gráfico de evolução expandido em modal e do período livre no modal.

## Impact

- `src/Pages/index.tsx`: sai a aba `evolucao`; o modal abre a partir da Visão geral; o `CardEvolucao` passa a ser renderizado dentro do modal.
- `src/Utils/resumo.ts`: `IdAbaResumo` e a lista de abas válidas sem `evolucao`.
- `src/Components/MiniEvolucao.tsx`: botão de expandir no cabeçalho.
- O cálculo dos dados por mês sai do `index.tsx` para `src/Utils/evolucaoPorMes.ts`, que recebe um intervalo "de" e "até". O mini card e o modal usam a mesma função.
- `src/Components/CardEvolucao.tsx`: o grupo 3m/6m/12m dá lugar, no modal, aos campos De e Até e aos atalhos.
- Componente novo de modal, `src/Components/ModalEvolucao.tsx`, com foco preso, Esc e clique fora.
- Testes: `index.grafico.test.tsx`, `index.test.tsx`, `index.abas.test.tsx` e `AbasResumo.test.tsx` abrem a aba Evolução e passam a abrir o modal. `ColunaLateral.test.tsx` e um teste novo do modal também mudam.
- Sem mudança no Back-End, na API ou nas dependências. Conferi que `GET /transacoes` e `GET /CompraParcelada` já devolvem todos os lançamentos do usuário, sem filtro de data. O período livre é calculado no front.
