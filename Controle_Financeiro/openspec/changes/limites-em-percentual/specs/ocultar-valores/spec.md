## ADDED Requirements

### Requirement: Limite do total escondido
Com os valores escondidos, o risco do limite na barra da receita MUST NOT aparecer, e os valores e a % do limite SHALL aparecer como `R$ ••••` e `••%`.

#### Scenario: Limite escondido
- **WHEN** os valores estão escondidos e existe limite para o total
- **THEN** o card não mostra o risco nem se o gasto está dentro do limite
