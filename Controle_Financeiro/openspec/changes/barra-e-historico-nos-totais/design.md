# Design

## Context

- Os totais do mês vêm de duas regras: receitas e investimentos pela data do lançamento, e despesas por `despesasDoPeriodo` (compra no cartão no mês da fatura, parcela no mês do vencimento).
- O Cauã escolheu o desenho em 25/12, juntando duas das cinco prévias: a barra da receita e o histórico de cada total.

## Goals / Non-Goals

**Goals:**
- Mostrar para onde foi a receita do mês e como cada total mudou.

**Non-Goals:**
- Mudar as contas dos totais ou o gráfico de Evolução.
- Escolher quantos meses o histórico mostra.

## Decisions

1. **Histórico com as mesmas regras dos totais**, e não com `evolucaoPorMes`, que põe investimento no cartão no mês da fatura. Assim a última barra é sempre o número mostrado ao lado.
2. **O histórico termina no mês escolhido** no Período, e a comparação é com o mês anterior a ele.
3. **A % é sempre da receita.** Quando as saídas passam dela, as partes dividem a barra pelo valor de cada uma, e a % pode passar de 100%.
4. **Sem barra quando não há receita ou quando há filtro de tipo**, porque a divisão ficaria errada (com "Receitas", pareceria que sobrou tudo).
5. **Sem histórico em "Todos os meses"**, porque não existe mês anterior.
6. **Com o olhinho fechado a barra fica inteira e cinza**, porque o tamanho das partes revelaria a %. O histórico continua desenhado, como os outros gráficos.
7. **Parte pequena fica sem texto na barra**; o leitor de tela recebe todas as partes.

## Risks / Trade-offs

- [O card fica mais alto e o calendário desce] → no computador o histórico fica ao lado do valor, para gastar pouca altura.
- [No meio do mês a comparação é com o mês anterior inteiro] → aceito; o Período mostra qual é o mês.
- [As % são arredondadas e a soma pode dar 99% ou 101%] → os valores em reais são exatos.
