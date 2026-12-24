# Spec Delta

## ADDED Requirements

### Requirement: Card Metas na Visão geral
A aba "Visão geral" SHALL mostrar o card "Metas" abaixo do card "Orçamento". Ele MUST NOT mudar com o seletor de mês nem com o filtro de tipo. Sem nenhuma meta, SHALL explicar para que serve e oferecer criar a primeira.

#### Scenario: Trocar o mês
- **WHEN** a pessoa troca o Período para outro mês
- **THEN** o card "Metas" continua igual

#### Scenario: Conta sem metas
- **WHEN** a conta não tem metas
- **THEN** o card mostra uma explicação curta e o botão "Nova meta"
