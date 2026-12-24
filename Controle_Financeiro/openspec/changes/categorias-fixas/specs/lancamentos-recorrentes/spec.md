## ADDED Requirements

### Requirement: Cartão em uso
Um cartão usado por uma recorrência MUST NOT ser excluído, e a API SHALL explicar o motivo.

#### Scenario: Excluir cartão usado
- **WHEN** a pessoa tenta excluir o cartão de uma recorrência que ainda não lançou nada
- **THEN** a API recusa dizendo que há lançamentos recorrentes com ele

## REMOVED Requirements

### Requirement: Categoria e cartão em uso
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Cartão em uso".
