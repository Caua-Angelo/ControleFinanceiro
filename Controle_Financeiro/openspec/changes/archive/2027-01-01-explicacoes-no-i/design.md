# Design

## Context

`carteira-com-preco-atual` criou o componente `Informacao`. As outras telas ainda usam parágrafos fixos.

## Goals / Non-Goals

**Goals:** menos texto na tela, sem perder a explicação de quem precisa dela.

**Non-Goals:** mudar o que as telas calculam.

## Decisions

1. **O que fica e o que sai.** Sai o que responde "como isto funciona?". Fica o que a pessoa precisa saber sem procurar: erro, aviso sobre os dados dela, lista vazia, regra para preencher e ação sem volta.
2. **Um componente só.** `CardSecao` ganha `informacao`. Nos campos, o "i" fica fora do `label`, e o campo continua descrito pela explicação para o leitor de tela.
3. **Balão pela API de popover do navegador.** Ele fica por cima de janelas e cards com rolagem. Abre em cima do "i", para não cobrir o número, e embaixo quando não há espaço. Sem suporte à API, usa posição fixa.
4. **Esc fecha só o balão,** e não a janela em que ele está. Rolar a tela também o fecha.

## Risks / Trade-offs

- [A pessoa não achar uma explicação que lia antes] → o "i" fica sempre ao lado do que explica.
- [Uma parada a mais no teclado por "i"] → é o que permite abrir sem mouse.
