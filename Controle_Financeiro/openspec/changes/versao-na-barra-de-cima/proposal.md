# Proposal

## Why

O botão "Versão" fica na barra da Visão geral, junto dos filtros, e some nas outras telas. O dono quer abri-lo de qualquer tela logada, ao lado do Perfil.

## What Changes

- "Versão" passa para a barra de cima, à esquerda de "Perfil", em todas as telas logadas. No celular, fica no menu ☰, acima de "Perfil".
- O botão sai da barra da Visão geral.
- Continua aparecendo só para a conta de `Admin:Email`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `pagina-versao`: o botão muda da Visão geral para a barra de cima.
- `identidade-visual`: o menu ganha "Versão", só para o dono.

## Impact

- **Front-End**: `Components/layout.tsx`, `Pages/index.tsx` e o hook novo `Utils/useEhDono.ts`, que substitui `Components/BotaoVersao.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
