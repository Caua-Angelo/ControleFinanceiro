## ADDED Requirements

### Requirement: Versões principais que ainda não servem
O Dependabot MUST NOT abrir pull request de versão principal do ESLint, do `@eslint/js` e do `@types/node`. Cada exceção SHALL ter o motivo escrito na configuração.

#### Scenario: ESLint novo sem suporte do jsx-a11y
- **WHEN** sai uma versão principal do ESLint que o `eslint-plugin-jsx-a11y` não aceita
- **THEN** nenhum PR é aberto para ela

#### Scenario: Atualização pequena do ESLint
- **WHEN** sai uma versão minor ou patch do ESLint
- **THEN** ela continua chegando no grupo de rotina
