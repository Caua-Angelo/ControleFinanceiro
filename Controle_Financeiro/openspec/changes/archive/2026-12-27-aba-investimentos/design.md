# Design

## Conta da projeção

- Cada mês, a carteira cresce pela variação dos ativos e, se a pessoa reinveste, também pelos dividendos. As duas taxas são anuais e viram mensais por juros compostos. O aporte entra no fim do mês.
- Os dividendos do mês são a carteira daquele mês vezes a taxa do ano dividida por 12.
- Padrões: aportes de R$ 2.500 e R$ 3.500, 5 anos, 12% de dividendos, 0% de variação e reinvestimento ligado.

## Quanto já está investido

É a soma dos Investimentos até hoje, menos as Receitas da categoria "Vendas". "Reserva de emergência" fica fora, porque não é dinheiro posto para render dividendos. A pessoa pode trocar o número, porque o Octapod guarda o valor pago, e não a cotação.

## Um gráfico só para os dois

`AreaArrastavel` desenha a área, a linha e a ficha. Proventos param em meses inteiros e mudam de cheio para tracejado no mês atual. Na projeção, a troca acontece onde a linha está.
