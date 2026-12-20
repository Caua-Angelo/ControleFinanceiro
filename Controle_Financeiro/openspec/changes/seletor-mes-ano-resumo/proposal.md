# Proposal

## Why

O filtro "Período" da tela principal (Resumo financeiro) só oferece uma lista fixa com o mês atual e os 11 meses anteriores, montada por `gerarMeses()` em `Front-End/Controle_Financeiro/src/Pages/index.tsx`. Não dá para consultar meses de anos anteriores nem olhar meses futuros que já têm lançamentos (por exemplo, parcelas de compras no cartão), e o filtro abre em "Todos os meses" ou no último valor salvo, não no mês corrente.

## What Changes

- Trocar o `<select>` de período por um seletor de mês e ano (month picker) com navegação por ano e uma grade de 12 meses.
- O mês atual passa a vir selecionado ao abrir a tela. O mês salvo no `localStorage` deixa de ser restaurado (o tipo de lançamento continua sendo).
- Qualquer mês passado, de qualquer ano, pode ser escolhido.
- Um mês futuro só fica habilitado quando o usuário logado tem nele uma receita, uma despesa (inclusive investimento), uma compra no cartão cujo mês de fatura caia nele ou uma parcela de compra parcelada com vencimento nele. Os demais meses futuros aparecem desabilitados, e anos futuros sem lançamento não são navegáveis.
- A opção "Todos os meses" continua existindo no seletor. O botão "Limpar" volta para o mês atual (e não mais para "Todos os meses").
- Ao escolher um mês no seletor principal, o card "Fatura do mês" acompanha esse mês. O campo próprio "Mês da fatura" continua funcionando de forma independente.
- **Sem endpoint novo na API**: o front já recebe todas as transações e compras parceladas do usuário logado (`GET /api/transacoes` e `GET /api/CompraParcelada`, ambos filtrados pelo usuário do token JWT), então os meses futuros com lançamento são calculados no próprio front. A justificativa e o cenário em que um endpoint passaria a ser necessário estão em `design.md`.
- Extrair a regra de "mês de competência" (mês da fatura para compras no cartão, mês de vencimento para parcelas), hoje repetida em três `useMemo` de `index.tsx`, para um utilitário reaproveitado pelo seletor e pelos cálculos do Resumo.

## Capabilities

### New Capabilities
- `resumo-filtro-mensal`: escolha do mês de referência da tela principal (Resumo financeiro): mês padrão, meses passados e futuros disponíveis, e como o mês escolhido se aplica aos indicadores, às últimas transações e à fatura do cartão.

### Modified Capabilities
<!-- Nenhuma: o projeto ainda não tem specs em openspec/specs/. -->

## Impact

- Front-end: `src/Pages/index.tsx` (estado `mesSelecionado`, `gerarMeses()`, `limparFiltros`, persistência em `localStorage`, sincronização com `mesFaturaSelecionado`), novo componente em `src/Components/` e novo utilitário em `src/Utils/`.
- Testes: o front não tem runner de testes; a change adiciona Vitest, jsdom e Testing Library como dependências de desenvolvimento e testes para o utilitário, o componente e a tela. No back, dois testes de integração novos sobre o isolamento das listagens.
- API e banco: sem alteração. O isolamento entre contas continua garantido pelos endpoints de listagem já existentes, que filtram por `UsuarioId` do token.
- Fora do escopo: o gráfico de evolução (filtro 3/6/12 meses) e a tela de Transações (`Transacao.tsx`), que não usa o filtro de período.
