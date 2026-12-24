# Design

## Context

- A tela já guarda a categoria da compra e a envia para a API ao salvar, mas sem um campo para trocar.
- A edição de transação à vista já tem o campo Categoria.

## Goals / Non-Goals

**Goals:**
- Trocar a categoria de uma compra parcelada sem excluir a compra.

**Non-Goals:**
- Liberar a edição de compra com parcela paga: continua sendo preciso reabrir as parcelas antes.
- Mudar o filtro de categoria da lista ou o card da compra parcelada.

## Decisions

1. **O mesmo campo nas duas edições.** O campo Categoria da transação à vista é reaproveitado, para os dois não ficarem diferentes.
2. **Compra parcelada conta como despesa ao abrir a edição.** Assim o campo lista só categorias de despesa, com a regra que já existe.

## Risks / Trade-offs

- [Salvar refaz as parcelas da compra] → já era assim; com os outros campos iguais, valores e vencimentos saem iguais.
