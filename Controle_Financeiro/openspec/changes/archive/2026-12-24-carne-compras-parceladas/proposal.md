# Proposal

## Why

O card de cada compra parcelada ocupa muito espaço com três caixas de números e esconde o que mais importa: quais parcelas já foram pagas e qual é a próxima. Para pagar uma parcela é preciso abrir a lista, e com várias compras abertas a página fica muito comprida.

## What Changes

- As compras parceladas da aba Transações passam a aparecer num quadro só: a lista de compras à esquerda e o carnê da compra escolhida à direita.
- Cada parcela vira uma folha do carnê. A paga leva o carimbo "Pago", a próxima fica em roxo com o botão "Pagar" e as seguintes têm um "Pagar" discreto, para continuar dando para adiantar parcelas.
- Tocar no carimbo "Pago" reabre a parcela.
- Acima do quadro aparecem a quantidade de compras e o total em aberto.
- No celular, o carnê abre embaixo da compra escolhida, e tocar nela de novo fecha.
- Editar e excluir a compra viram ícones na capa do carnê.
- **BREAKING**: o botão "Ver parcelas" deixa de existir, porque as parcelas da compra escolhida já ficam à mostra.
- A paginação passa de 3 para 6 compras por página, já que cada compra ocupa bem menos espaço na lista.

## Capabilities

### New Capabilities

- `compras-parceladas`: como as compras parceladas e as parcelas são mostradas e pagas.

### Modified Capabilities

- `layout-telas`: a regra dos botões de ação deixa de citar "Ver parcelas" e passa a permitir ícones na capa do carnê.

## Impact

- **Front-End**: componente novo `Components/ComprasParceladas.tsx`, usado por `Components/GestaoTransacoes.tsx`. As imagens dos cartões saem de `Components/CardFatura.tsx` e vão para um arquivo comum.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
