# Fatura por categoria na aba Cartões

## Why
O extrato mostra as compras uma a uma, com o ícone da categoria, mas não diz quanto da fatura foi para cada categoria nem quais compras formam esse valor. "Gastos por categoria", na Visão geral, soma todos os gastos do mês, não a fatura de um cartão.

## What Changes
- Embaixo de "Seus cartões" entra a lista "Onde foi parar": as categorias da fatura do cartão escolhido, da maior para a menor, com o número de compras, a parte da fatura e o valor.
- Tocar numa categoria acende as compras dela no extrato, e as outras ficam em letra mais clara. Tocar de novo volta ao normal.
- Se a primeira compra acesa estiver fora da vista, a tela rola até ela. No celular, onde a lista fica longe do extrato, aparece em cima das compras um resumo da categoria com o botão "Limpar".
- O extrato passa a mostrar mais compras antes de começar a rolar no computador.

Baseado no bloco features-22 do React Bits Pro, com código próprio. A lista não troca de item sozinha, como a do original, para não atrapalhar a leitura.

## Capabilities

### Modified Capabilities
- `fatura-cartao`: lista das categorias da fatura e destaque das compras no extrato.

## Impact
- Só o site: `CardFatura.tsx`, um componente novo e os testes deles. Sem mudança na API nem no banco e sem pacote novo.
