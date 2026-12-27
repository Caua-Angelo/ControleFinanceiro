## ADDED Requirements

### Requirement: Valor da recorrência com ponto de milhar
Ao cadastrar ou editar um lançamento recorrente, o site SHALL ler o valor com as mesmas regras da transação.

#### Scenario: Editar para um valor com milhar
- **WHEN** a pessoa edita uma recorrência, digita "1.200" e salva
- **THEN** a recorrência fica com R$ 1.200,00 por mês
