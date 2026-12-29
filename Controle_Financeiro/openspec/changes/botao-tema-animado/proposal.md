# Proposal

## Why

A troca entre o modo claro e o escuro é seca: a tela inteira muda de cor de uma vez. O Cauã pediu o efeito do Animated Theme Toggler do Magic UI, em que o modo novo se espalha pela tela num círculo que sai do botão, e aprovou a prévia.

## What Changes

- Ao clicar no botão de lua e sol, o modo novo entra num círculo que nasce no centro do botão e cresce até cobrir a tela, em 0,4 segundo.
- Com "reduzir movimento" ligado no aparelho, ou num navegador sem View Transitions, a troca continua na hora, sem animação.
- O botão, os ícones, os rótulos e a gravação no navegador e na conta não mudam.
- Nenhum pacote novo: o original usa `lucide-react` e `cn`, que ficam de fora. Os ícones continuam os do Octapod.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `modo-escuro`: a troca ganha a animação em círculo.

## Impact

- **Front-End**: `Components/BotaoTema.tsx` e duas regras de `::view-transition` em `index.css`.
- **Testes**: Vitest em `Components/BotaoTema.test.tsx`.
- **Back-End e banco**: nada muda.
