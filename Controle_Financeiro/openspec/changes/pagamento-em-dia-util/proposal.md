# Proposal

## Why

O app mostra o dia de vencimento do cartão sem olhar o calendário. Quando ele cai em fim de semana ou feriado, a pessoa só paga no próximo dia útil, e o app não diz que dia é esse. Em outubro de 2026, por exemplo, o dia 10 foi sábado e o dia 12 foi feriado: a fatura era paga no dia 13. O calendário da Visão geral também não mostra feriados nem o dia de pagar a fatura.

## What Changes

- O app calcula o dia de pagamento: o vencimento ou, se ele não for dia útil, o próximo dia útil.
- O calendário da Visão geral marca os feriados com o nome e mostra a fatura de cada cartão no dia de pagamento, com o total.
- A Fatura do mês, na Visão geral e na aba Cartões, mostra o dia de pagamento de cada cartão.
- As folhas do carnê das compras parceladas mostram o dia de pagamento.
- Quando a data muda, o app mostra também o vencimento original.

Contam como dia sem pagamento os sábados, os domingos e os feriados bancários nacionais: 1º de janeiro, segunda e terça de Carnaval, Sexta-feira Santa, 21 de abril, 1º de maio, Corpus Christi, 7 de setembro, 12 de outubro, 2, 15 e 20 de novembro e 25 de dezembro.

Ficam de fora:

- Feriados de Pernambuco e do Recife (6 de março, 24 de junho, 16 de julho, 8 de dezembro).
- Lançamentos recorrentes, que continuam no dia escolhido.
- O dia de fechamento do cartão e o mês de cada fatura, que não mudam.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `fatura-cartao`: dia de pagamento da fatura em dia útil.
- `resumo-calendario-abas`: feriados e pagamento das faturas no calendário.
- `compras-parceladas`: a folha do carnê mostra o dia de pagamento.

## Impact

Só front-end: um utilitário novo de dias úteis, o calendário, os dois quadros de fatura e o carnê. Sem mudança na API, sem script no banco e sem pacote novo. Vale também para o que já está lançado.
