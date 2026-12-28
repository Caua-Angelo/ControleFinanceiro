## ADDED Requirements

### Requirement: Barra da receita que enche
Ao aparecer, a barra da receita SHALL encher da esquerda para a direita, uma parte depois da outra, em menos de 2 segundos, e MUST NOT repetir a animação ao trocar de mês. Durante a animação, os balões SHALL continuar funcionando. Com movimento reduzido, a barra SHALL aparecer já cheia.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa abre a Visão geral num mês com gasto, investimento e sobra
- **THEN** a barra enche com o gasto, depois com o investido e depois com o que sobrou

#### Scenario: Animações desligadas
- **WHEN** as animações do aparelho estão desligadas
- **THEN** a barra já aparece cheia, sem movimento
