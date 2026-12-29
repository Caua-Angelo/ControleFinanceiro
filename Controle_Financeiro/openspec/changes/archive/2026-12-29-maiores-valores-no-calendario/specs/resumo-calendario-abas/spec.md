## MODIFIED Requirements

### Requirement: Calendário de lançamentos
A aba "Visão geral" SHALL mostrar o calendário do mês escolhido com semanas começando no domingo e dias de outros meses vazios. Cada dia SHALL mostrar os lançamentos daquele dia como etiquetas com o nome na cor do texto e só o valor na cor do tipo (entrada verde, saída vermelha, investimento azul, compra no cartão roxa), sem fundo colorido, com no máximo 2 etiquetas e "+N" para o resto. Depois das faturas a pagar, as etiquetas SHALL ser as dos lançamentos de maior valor, entrada ou saída. O dia de hoje MUST ficar marcado.

#### Scenario: Novembro de 2026
- **WHEN** o mês escolhido é novembro de 2026
- **THEN** a primeira semana começa no dia 1 no domingo e o mês tem 30 dias

#### Scenario: Mais de duas etiquetas
- **WHEN** um dia tem 4 lançamentos
- **THEN** aparecem 2 etiquetas e "+2"

#### Scenario: Maiores valores primeiro
- **WHEN** um dia tem um café de R$ 12, o salário de R$ 6.200 e o aluguel de R$ 1.800
- **THEN** aparecem as etiquetas do salário e do aluguel, e "+1"

#### Scenario: Investimento no calendário
- **WHEN** um lançamento é de categoria de investimento
- **THEN** o valor é azul e a etiqueta é tratada como Investimento, não como Saída
