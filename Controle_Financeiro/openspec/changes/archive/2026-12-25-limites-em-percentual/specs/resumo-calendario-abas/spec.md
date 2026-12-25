## ADDED Requirements

### Requirement: Limite do total no card de totais
Com um limite para o total de gastos, o card de totais SHALL marcar esse limite na barra da receita e dizer quanto resta ou quanto passou. O card SHALL ter o botão "Definir limites", que abre a mesma janela do Orçamento. Com filtro de tipo ou em "Todos os meses", o limite MUST NOT aparecer.

#### Scenario: Dentro do limite
- **WHEN** o limite é 60% e 43% da receita foi gasta
- **THEN** a barra tem um risco em 60% e o card diz quanto ainda resta

#### Scenario: Passou do limite
- **WHEN** as despesas passam do limite do total
- **THEN** o card diz, em vermelho, quanto passou

#### Scenario: Sem barra
- **WHEN** o mês ainda não tem receita
- **THEN** o card mostra só a frase do limite, sem o risco

#### Scenario: Limite maior que a barra
- **WHEN** o limite em reais é maior que a receita e que tudo o que saiu no mês
- **THEN** o card mostra só a frase do limite, sem o risco

#### Scenario: Sem limite definido
- **WHEN** a pessoa não definiu limite para o total
- **THEN** a barra aparece sem o risco e sem a frase
