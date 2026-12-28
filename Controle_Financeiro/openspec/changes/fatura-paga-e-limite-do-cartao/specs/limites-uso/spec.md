## ADDED Requirements

### Requirement: Quantidade máxima de pagamentos de fatura
Cada conta SHALL ter no máximo 2.000 pagamentos de fatura, com o mesmo comportamento dos outros limites de quantidade.

#### Scenario: Acima do limite
- **WHEN** uma conta com 2.000 pagamentos tenta registrar outro
- **THEN** a API responde 409 com uma mensagem que diz o limite, e nada é gravado
