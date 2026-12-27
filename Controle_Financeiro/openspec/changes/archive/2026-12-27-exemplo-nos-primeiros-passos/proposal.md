# Exemplo nos Primeiros passos

## Why
O card dos primeiros passos diz o que fazer, mas a conta nova está toda vazia, e a pessoa não vê para que serve cada passo.

## What Changes
- No computador, os passos ficam à esquerda e um exemplo do Octapod, com dados inventados, à direita. Escolher um passo acende no exemplo o que ele preenche, e um botão embaixo dos passos faz a ação, como "Cadastrar cartão".
- O primeiro passo que falta fazer já começa escolhido. Nada troca sozinho.
- No celular o card continua como está: tocar no passo já abre a tela dele, porque o exemplo ocuparia a tela inteira.

Usa a mesma lista e os mesmos exemplos da página Conheça.

## Capabilities

### Modified Capabilities
- `primeiros-passos`: o exemplo ao lado dos passos e o botão da ação.

## Impact
- Só o site: `PrimeirosPassos.tsx`, `index.tsx` e os testes. Sem mudança na API nem no banco e sem pacote novo.
- No computador, abrir um passo diferente do escolhido passa a pedir dois cliques.
