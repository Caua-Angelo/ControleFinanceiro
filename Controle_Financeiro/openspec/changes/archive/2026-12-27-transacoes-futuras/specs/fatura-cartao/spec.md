## ADDED Requirements

### Requirement: Compra prevista no extrato
No extrato do cartão, a compra à vista com data depois de hoje SHALL mostrar a etiqueta "Previsto" e SHALL contar no total da fatura dela. Parcela MUST NOT mostrar a etiqueta.

#### Scenario: Compra à vista futura
- **WHEN** hoje é 27/12/2026 e há uma compra à vista no cartão em 05/01/2027
- **THEN** ela aparece no extrato da fatura dela com "Previsto" e entra no total

#### Scenario: Parcela que ainda vai vencer
- **WHEN** a fatura tem uma parcela com vencimento futuro
- **THEN** a parcela aparece como hoje, sem a etiqueta
