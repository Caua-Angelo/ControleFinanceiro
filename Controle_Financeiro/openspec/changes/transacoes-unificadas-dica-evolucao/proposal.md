# Proposal

## Why

Hoje os dados de um mês no mini card "Evolução · 6 meses" da Visão geral só aparecem depois de clicar, e o Cauã quer vê-los só passando o mouse. Além disso, as transações estão em dois lugares: a aba Transações do Resumo só lista o mês, e a página `/transacao` concentra cadastro, filtros, edição e parceladas. Isso obriga a ir e voltar entre as duas.

## What Changes

- Mini card "Evolução · 6 meses" da Visão geral:
  - No computador, passar o mouse sobre um mês mostra uma dica com o nome do mês, Receitas, Despesas, Investimentos e % da receita gasto, que some ao tirar o mouse. Com o foco do teclado, a dica também aparece.
  - Decisão do Cauã (21/12/2026, "Só troca o mês"): no computador, o clique só escolhe o mês do Período e a caixinha deixa de abrir. No celular, onde não há mouse, tocar num mês continua escolhendo o mês e abrindo a caixinha de hoje.
- Uma tela única de transações:
  - Decisão do Cauã (21/12/2026, "Na aba Transações do Resumo"): ela fica na aba "Transações" do Resumo (`/?aba=transacoes`) e junta tudo o que `/transacao` faz hoje: cadastro de transação e compra parcelada, filtros, Todas / À vista / Parceladas, edição, exclusão, ver e pagar parcelas, e paginação.
  - **BREAKING**: `/transacao` deixa de ser uma tela própria e passa a redirecionar para `/?aba=transacoes`. Os atalhos "Parceladas →" levam para `/?aba=transacoes&lista=parceladas`. O botão "Gerenciar transações →" sai.
  - Decisão do Cauã (21/12/2026, "Lista do mês + cadastro em modal"): a lista segue o mês do Período e o filtro de tipo da barra do Resumo ("Todos os meses" mostra tudo). Os filtros de descrição e categoria e o seletor Todas / À vista / Parceladas ficam no card. O cadastro abre num modal pelo botão "+ Nova transação".
- Fora do escopo: back-end, endpoints, regras de cálculo e a aba Evolução, que continua com a caixinha ao clicar.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `resumo-calendario-abas`: dica ao passar o mouse no mini card de Evolução, aba Transações como tela única de transações e redirecionamento de `/transacao`.

## Impact

- Front-end: `src/Components/MiniEvolucao.tsx`, `src/Pages/index.tsx` (aba Transações), `src/Pages/Transacao.tsx` (vira conteúdo da aba), `src/App.tsx` (redirecionamento), `src/Components/CardFatura.tsx` e `src/Components/ResumoFatura.tsx` (destino de "Parceladas").
- Testes: `src/Pages/Transacao.test.tsx`, `src/Pages/index.abas.test.tsx`, `src/Components/ColunaLateral.test.tsx` e novos testes da tela única.
- Sem mudança no back-end nem na API.
