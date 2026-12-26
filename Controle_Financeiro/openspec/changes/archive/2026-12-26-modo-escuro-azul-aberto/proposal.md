# Proposal

## Why

O Cauã achou o modo escuro escuro demais e pediu um azul um pouco mais claro. Entre três tons em imagem, ele escolheu o "Azul aberto".

## What Changes

- No modo escuro, o fundo, o cabeçalho, os cards, os campos e os contornos passam para um azul mais claro.
- As letras coloridas (verde, vermelho, azul e roxo) ficam mais claras, para continuar fáceis de ler sobre o azul novo.
- Barras, colunas, pontos e contornos coloridos também ficam mais claros no modo escuro, porque os tons atuais quase somem no azul novo. O texto dentro da barra de totais passa a ser azul-marinho.
- O modo claro continua com as mesmas cores.

Fora do escopo: os botões cheios (roxo e vermelho) continuam com a mesma cor e letra branca. O fundo deles se destaca menos do card, mas o texto continua com contraste de pelo menos 4,5:1.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `identidade-visual`: contraste mínimo de barras e contornos coloridos e das letras dentro das barras.

## Impact

- **Front-End**: `index.css`, `theme/cores.ts`, `public/tema.js` e as classes de cor das barras nos cards e gráficos.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
