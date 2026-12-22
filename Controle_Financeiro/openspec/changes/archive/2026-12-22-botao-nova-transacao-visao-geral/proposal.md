# Proposal

## Why

A Visão geral é a tela que abre primeiro, mas para cadastrar uma transação é preciso trocar para a aba Transações. O Cauã quer cadastrar direto dali. Ele também quer o olhinho de esconder valores à esquerda do seletor de mês, e não à direita.

## What Changes

- O botão do olhinho fica na barra do Resumo, imediatamente à esquerda do seletor de mês, em todas as abas.
- A aba Visão geral ganha o botão "+ Nova transação", na barra de filtros, à esquerda do olhinho.
- O botão abre o mesmo modal de cadastro da aba Transações (receita, despesa, investimento e compra parcelada).
- Depois de salvar, a pessoa continua na Visão geral e os totais, o calendário, a fatura e as últimas transações são recarregados.
- Só front-end. Back-end e API sem mudança.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `ocultar-valores`: define a posição do olhinho, à esquerda do seletor de mês.
- `resumo-calendario-abas`: a Visão geral também permite cadastrar transações.

## Impact

- **Front-End** (`Front-End/Controle_Financeiro/src`):
  - `Pages/index.tsx`: ordem da barra de filtros e botão na Visão geral.
  - `Components/GestaoTransacoes.tsx`: o modal de cadastro sai daqui para um componente próprio, usado nas duas abas.
- **Back-End** e **pacotes**: nenhum.
- **Testes**: Vitest + Testing Library em cada tarefa.
