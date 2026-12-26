# Proposal

## Why

O fundo do Octapod já é azul-marinho, mas os cards, as janelas e os formulários são brancos e ocupam quase toda a tela. À noite isso cansa a vista. O Cauã pediu um modo escuro para o site.

## What Changes

- Um botão de lua e sol no cabeçalho troca entre o modo claro (o atual) e o escuro, em todas as telas logadas, no computador e no celular.
- A escolha fica guardada no navegador. Quem nunca escolheu vê o modo do aparelho.
- No modo escuro, o fundo, os cards, as janelas, os campos, os gráficos e os avisos usam tons escuros de azul, com verde, vermelho, azul e roxo mais claros nos textos.
- O modo claro continua com as mesmas cores.

## Capabilities

### New Capabilities

- `modo-escuro`: botão, escolha guardada, modo do aparelho e abertura sem clarão.

### Modified Capabilities

- `identidade-visual`: a paleta e o contraste passam a valer para os dois modos.

## Impact

- **Front-End**: `index.css`, `theme/cores.ts`, `index.html`, `public/tema.js`, `layout.tsx` e as classes de cor das telas.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
