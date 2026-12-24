# Proposal

## Why

O botão "+ Nova transação" da Visão geral fica na barra de abas e filtros, longe do calendário, que é onde os lançamentos aparecem. No celular ele ainda ocupa uma linha inteira da barra.

## What Changes

- O botão "+ Nova transação" sai da barra e passa a ficar ao lado do título "Calendário de lançamentos".
- No celular, o título quebra em duas linhas e o botão fica à direita dele.
- Com "Todos os meses" escolhido não há calendário, então o botão aparece no card "Escolha um mês para ver o calendário de lançamentos".
- O cadastro em si não muda: abre o mesmo modal e, depois de salvar, a pessoa continua na Visão geral.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: muda o lugar do botão "+ Nova transação" na Visão geral.

## Impact

- **Front-End**: `Pages/index.tsx` e `Components/CalendarioMes.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Fora do escopo**: o botão da aba Transações e o botão "Versão", que é tratado em outra change.
