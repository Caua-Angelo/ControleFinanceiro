# Design

## Context

- O Cauã escolheu entre 10 desenhos em 24/12/2026: gostou do "Carnê" e do "Lista e detalhe" e aprovou a fusão dos dois.
- Uma compra pode ter de 2 a 60 parcelas. Compra com parcela paga não pode ser editada.
- `GestaoTransacoes.tsx` já busca, filtra, ordena, pagina, paga e reabre. Só a apresentação muda.

## Goals / Non-Goals

**Goals:**
- Ver de relance o que já foi pago e pagar a próxima parcela com um clique.
- Funcionar de 360px até telas largas, com 2 ou com 60 parcelas.

**Non-Goals:**
- Mudar o cálculo das parcelas, a API, a fatura ou o cadastro de compra parcelada.
- Pagar várias parcelas de uma vez.

## Decisions

1. **Componente próprio, sem buscar dados.** `ComprasParceladas` recebe as compras da página e as ações. Alternativa: manter tudo em `GestaoTransacoes`, que já passa de mil linhas.
2. **Folhas em grade que quebra linha.** Alternativa: uma fileira só, como no desenho original do carnê, que fica ilegível a partir de umas 12 parcelas.
3. **A primeira compra da página já vem aberta.** Se a escolhida sair da página (filtro, exclusão ou troca de página), vale a primeira de novo.
4. **Lado a lado a partir de 1024px, um embaixo do outro abaixo disso.** O carnê existe uma vez só na página, para leitor de tela e teclado não passarem por ele em dobro. Abaixo de 1024px a capa encolhe para uma linha com a data, o valor total e os ícones, porque a compra logo acima já mostra o resto.
5. **"Pagar" também nas parcelas futuras, com menos destaque.** Hoje já dá para adiantar parcela, e o desenho não pode tirar isso.
6. **O carimbo é um botão.** O nome acessível é "Reabrir parcela N de M", e a dica ao passar o mouse diz o mesmo.

## Risks / Trade-offs

- [Reabrir uma parcela sem querer ao tocar no carimbo] → o aviso confirma a mudança e um clique em "Pagar" desfaz, como já é hoje.
- [Compra de 60 parcelas deixa o carnê comprido] → só o carnê escolhido fica aberto, então a página cresce por uma compra de cada vez.
