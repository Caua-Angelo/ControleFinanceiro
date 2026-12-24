# Spec Delta

## ADDED Requirements

### Requirement: Quantidade máxima de metas
Cada conta SHALL ter no máximo 20 metas, com o mesmo comportamento dos outros limites de quantidade.

#### Scenario: Limite de metas
- **WHEN** uma conta com 20 metas tenta criar outra
- **THEN** a API responde 409 com uma mensagem que diz o limite, e nada é gravado
