# lembrete-de-vencimento Specification

## ADDED Requirements

### Requirement: Conta bloqueada sem lembrete
O lembrete MUST NOT ser enviado a uma conta bloqueada.

#### Scenario: Fatura de conta bloqueada
- **WHEN** faltam 3 dias para pagar a fatura de uma conta bloqueada
- **THEN** nenhum e-mail sai
