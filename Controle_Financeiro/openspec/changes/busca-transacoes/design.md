# Design

## Context

A tela já carrega todas as transações e compras parceladas da conta e filtra no navegador. O nome do ativo fica na descrição, não em um campo próprio.

## Goals / Non-Goals

**Goals:** achar um lançamento sem saber o mês e ver a soma do que foi achado.

**Non-Goals:** lucro, preço médio ou quantidade por ativo.

## Decisions

- **Buscar no navegador.** Os dados já estão na tela, então não é preciso criar endpoint.
- **Um campo só.** Se o texto parece um valor, a busca olha a descrição e o valor. Assim "99" acha tanto "Uber 99" quanto R$ 99,00.
- **Todos os meses por padrão.** Quem busca normalmente não sabe o mês. O Período da barra não muda, e apagar a busca volta à lista do mês.
- **Valor sem centavos acha qualquer centavo.** "45" acha 45,00 e 45,90; "45,90" acha só 45,90. O ponto seguido de três dígitos é separador de milhar.
- **Soma por tipo, sem saldo.** Compra de ativo não é gasto, então um saldo único confundiria.
- **Parcelada na soma.** Em todos os meses conta o valor total da compra; no mês, só as parcelas que vencem nele.

## Risks / Trade-offs

- O ativo só é achado se o nome estiver na descrição.
- Com os valores escondidos, a busca por valor continua funcionando, porque a própria pessoa digitou o número. A soma fica escondida.
