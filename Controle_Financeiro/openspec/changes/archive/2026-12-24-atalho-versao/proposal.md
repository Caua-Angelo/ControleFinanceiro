# Proposal

## Why

A página `/versao` só abre digitando o endereço, e dela não há como voltar para o Resumo.

## What Changes

- Botão "Versão" na barra da Visão geral, que abre `/versao`. Só aparece para a conta de `Admin:Email`.
- O ícone do Octapod na página `/versao` vira um link para a Visão geral.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `pagina-versao`: ganha o botão de entrada na Visão geral e o link de volta.

## Impact

- **Front-End**: `Pages/index.tsx`, `Pages/VersaoPage.tsx` e o componente novo `BotaoVersao.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
