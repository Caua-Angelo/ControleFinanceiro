# Design

## Context

- O código do React Bits é copiado para o projeto, com a licença ao lado, como já foi feito com a Aurora.
- O Rubber Segment pede o pacote `motion`, e o Glide Select, dois pacotes de ícones.

## Goals / Non-Goals

**Goals:**
- Usar os seis efeitos como na prévia, sem pacotes novos e sem perder informação nem acesso pelo teclado.

**Non-Goals:**
- Trocar a confirmação de compras parceladas, metas, recorrências e cartões. A prévia mostrou só a lista de transações.

## Decisions

1. **Abas escritas no projeto.** O original usa `motion` e vira um grupo de opções (`radio`). As abas continuam `tablist`, com as mesmas teclas, e o movimento usa `element.animate` com os tempos do original.
2. **Cinco componentes copiados** (Glide Select, Activity Ribbon, Slosh Gauge, Hold Button e Glare Hover). Os ícones do Glide Select viraram SVG e o texto em inglês do Hold Button foi traduzido.
3. **Regras de lint e de cor em `reactBits/`.** O código é de terceiros: as regras de `react-hooks` e a proibição de cor em hex não valem nessa pasta. Quem usa passa as cores da paleta.
4. **A linha não muda o mês só com o mouse em cima.** O original troca ao passar o mouse, e isso mudaria a tela toda sem querer. Passar o mouse só mostra os números do mês; soltar o clique ou o dedo, ou usar as setas, escolhe.
5. **Os outros números ficam embaixo da linha.** A linha só mostra gastos. Com Receitas, Investimentos, % e Sobrou sempre visíveis, a dica e a caixinha do mini card deixam de ser necessárias.
6. **Leitor de tela no "Excluir".** Quem usa leitor de tela aciona o botão sem segurar; nesse caso aparece a confirmação do navegador.
7. **O tanque some com o olhinho fechado**, porque mostra o percentual.

## Risks / Trade-offs

- [A linha mostra menos que as colunas de uma vez] → os números do mês ficam embaixo e o gráfico grande continua a um toque.
- [A pessoa toca rápido em "Excluir" e nada acontece] → aparece o aviso "Segure o botão para excluir."
- [Navegador sem WebGL 2] → o tanque mostra o nível parado.
