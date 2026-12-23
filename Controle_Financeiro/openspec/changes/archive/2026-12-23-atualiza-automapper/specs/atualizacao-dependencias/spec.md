# Spec Delta

## ADDED Requirements

### Requirement: MediatR fora do back-end
Os projetos do back-end MUST NOT referenciar o MediatR, porque nenhum código o usa.

#### Scenario: MediatR adicionado de novo
- **WHEN** alguém adiciona o MediatR a um projeto do back-end
- **THEN** um teste automatizado falha
