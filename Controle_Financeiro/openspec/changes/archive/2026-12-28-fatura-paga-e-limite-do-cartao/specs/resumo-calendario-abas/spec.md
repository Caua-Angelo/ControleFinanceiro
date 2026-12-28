## ADDED Requirements

### Requirement: Fatura paga no calendário
A fatura toda paga SHALL aparecer no calendário com "Paga", no mesmo dia de pagamento de antes, e o leitor de tela MUST NOT anunciá-la como "para pagar". Uma fatura paga em parte SHALL mostrar o que falta.

#### Scenario: Paga antes do dia
- **WHEN** hoje é 28/12/2026 e a fatura do dia 11/01/2027 já foi paga
- **THEN** ela aparece em 11/01 com "Paga"
