# fatura-cartao Specification Delta

## ADDED Requirements

### Requirement: Dia de pagamento em dia útil
O app SHALL calcular o dia de pagamento de cada fatura: o dia de vencimento do cartão no mês da fatura ou, se ele não for dia útil, o próximo dia útil. Não são dias úteis os sábados, os domingos e os feriados bancários nacionais: 1º de janeiro, segunda e terça de Carnaval, Sexta-feira Santa, 21 de abril, 1º de maio, Corpus Christi, 7 de setembro, 12 de outubro, 2, 15 e 20 de novembro (este desde 2024) e 25 de dezembro. O ajuste MUST NOT mudar o mês nem o total de nenhuma fatura.

#### Scenario: Fim de semana seguido de feriado
- **WHEN** o cartão vence no dia 10 e a fatura é de outubro de 2026, em que o dia 10 é sábado e o dia 12 é feriado
- **THEN** o dia de pagamento é terça-feira, 13/10/2026

#### Scenario: Vencimento em dia útil
- **WHEN** o cartão vence no dia 10 e a fatura é de dezembro de 2026, em que o dia 10 é quinta-feira
- **THEN** o dia de pagamento é 10/12/2026

#### Scenario: Pagamento no mês seguinte
- **WHEN** o cartão vence no dia 31 e a fatura é de janeiro de 2027, em que o dia 31 é domingo
- **THEN** o dia de pagamento é 01/02/2027, e a fatura continua sendo a de janeiro, com o mesmo total

#### Scenario: Feriado local
- **WHEN** o vencimento cai em 24/06/2027, quinta-feira, feriado só em alguns estados e cidades
- **THEN** o dia de pagamento continua 24/06/2027

### Requirement: Dia de pagamento na Fatura do mês
A fatura da Visão geral e o extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão. Quando ele for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo.

#### Scenario: Data adiada
- **WHEN** a pessoa abre no extrato a fatura de outubro de 2026 de um cartão que vence no dia 10
- **THEN** aparecem "Pagar até ter, 13/10" e o aviso de que o vencimento, dia 10, cai num sábado

#### Scenario: Data sem ajuste
- **WHEN** o vencimento cai em dia útil
- **THEN** aparece só o dia de pagamento, sem aviso
