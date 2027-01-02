## ADDED Requirements

### Requirement: Horário do lembrete
A API SHALL conferir os lembretes de hora em hora, das 8h às 20h de Brasília, e MUST NOT enviar fora desse horário.

#### Scenario: API ligada de madrugada
- **WHEN** a API volta ao ar às 3h
- **THEN** os lembretes do dia saem só a partir das 8h
