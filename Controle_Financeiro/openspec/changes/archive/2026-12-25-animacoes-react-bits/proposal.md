# Proposal

## Why

O Octapod mostra as telas prontas de uma vez, e o Cauã achou o resultado sem vida, principalmente na aba Análise. Ele viu componentes do React Bits numa prévia local e escolheu quatro para usar no site todo.

## What Changes

- **Números contando** (Count Up): os totais em destaque contam até o valor.
- **Cards entrando** (Animated Content): os cards sobem e aparecem quando entram na tela.
- **Título em degradê** (Gradient Text): os títulos de telas, cards e janelas ficam em degradê roxo e azul, que se move devagar.
- **Fundo aurora** (Aurora): luzes roxas e azuis atrás dos cards, nas telas logadas e nas de login, cadastro e senha.
- Quem desligou as animações no aparelho vê tudo parado, já no estado final.

## Capabilities

### New Capabilities

- `animacoes`: as animações das telas e quando elas não acontecem.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: `Components/Entrada.tsx`, `Components/ValorAnimado.tsx`, `Components/FundoAurora.tsx`, `Components/TelaCentral.tsx`, `Components/reactBits/Aurora.tsx`, `Utils/animacoes.ts` (novos), `index.css` e as telas que usam cada efeito.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
