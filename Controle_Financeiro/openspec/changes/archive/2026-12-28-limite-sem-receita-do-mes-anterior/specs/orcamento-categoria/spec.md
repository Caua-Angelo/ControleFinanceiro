## MODIFIED Requirements

### Requirement: Receita usada nos limites em %
Em mês passado ou futuro, a conta SHALL usar só a receita dele. No mês atual, SHALL usar a maior entre a receita do mês e a do mês anterior, e a tela MUST avisar quando usar a do mês anterior. Sem receita para usar, o limite em % MUST NOT ser calculado.

#### Scenario: Antes do salário
- **WHEN** dezembro, o mês atual, só tem R$ 30,00 de receita e novembro teve R$ 6.200,00
- **THEN** um limite de 10% é R$ 620,00 e a tela diz que usa a receita de novembro

#### Scenario: Mês passado
- **WHEN** a pessoa abre outubro, que teve R$ 5.000,00 de receita
- **THEN** um limite de 10% é R$ 500,00, mesmo que setembro tenha tido mais

#### Scenario: Sem receita
- **WHEN** o mês atual e o anterior não têm receita
- **THEN** o limite em % aparece sem valor, com a explicação, e os limites em reais continuam valendo

#### Scenario: Próximo mês ainda sem receita
- **WHEN** dezembro, o mês atual, teve R$ 6.200,00 de receita e a pessoa abre janeiro, que ainda não tem receita
- **THEN** o limite em % aparece sem valor em reais, com a explicação, e nenhum valor usa a receita de dezembro
