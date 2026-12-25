## ADDED Requirements

### Requirement: Barra e histórico dos totais escondidos
Com os valores escondidos, a barra da receita SHALL aparecer inteira numa cor neutra, sem as partes, e as diferenças para o mês anterior SHALL mostrar `R$ ••••`. O histórico SHALL continuar desenhado, sem números.

#### Scenario: Barra escondida
- **WHEN** os valores estão escondidos
- **THEN** a barra não mostra as partes e aparece `••%` no lugar das porcentagens
