# Design

## Context

A API guarda `DiaVencimento` no cartão e `DataVencimento` em cada parcela. O front usa o mês dessa data para montar fatura, orçamento, gráfico e relatório. O calendário mostra as compras no dia em que foram feitas e não mostra o pagamento da fatura.

## Goals / Non-Goals

**Goals:** mostrar o dia em que a fatura é paga de fato, sem mudar nenhum total.

**Non-Goals:** feriados locais, recorrências, fechamento do cartão, lembretes e datas do relatório exportado, que segue com o vencimento original.

## Decisions

- **Calcular na tela, sem gravar.** Se a data ajustada fosse gravada na parcela, um vencimento no dia 31, sábado, passaria para o mês seguinte e mudaria o total das duas faturas. Calculando na tela, o mês da fatura continua o do vencimento original, e as parcelas antigas já aparecem certas.
- **Só feriados bancários nacionais.** É o critério da Resolução CMN 4.880/2020, art. 6º, que inclui Carnaval e Corpus Christi. Feriado local não garante o adiamento em bancos de atuação nacional. Se o app adiasse por engano, a pessoa pagaria com atraso, então a dúvida é resolvida pela data mais cedo.
- **31 de dezembro conta como dia útil.** As agências não atendem, mas a data não é feriado. Vale o mesmo critério da data mais cedo.
- **Feriados calculados no código.** Os fixos ficam numa lista, e os móveis saem da data da Páscoa. Assim vale para qualquer ano, sem serviço externo nem pacote. O 20 de novembro só conta a partir de 2024, quando virou feriado nacional.
- **O pagamento não é um lançamento.** No calendário ele tem visual próprio e fica fora dos totais e da contagem de lançamentos, porque as compras já contam como despesa.

## Risks / Trade-offs

- Um feriado nacional novo exige mudar a lista. Os testes fixam as datas de 2026 e 2027.
- Em cartão que vence num dia igual ou anterior ao do fechamento, o app já junta a compra à vista pelo mês do fechamento e a parcela pelo mês do vencimento. O dia de pagamento segue o mês da fatura mostrado no app. Corrigir esse agrupamento fica fora desta mudança.
