## ADDED Requirements

### Requirement: Data futura recusada na importação
A API MUST recusar a importação que tenha linha com data depois de hoje em Brasília, dizendo qual é a linha, sem gravar nenhuma.

#### Scenario: Linha futura enviada direto à API
- **WHEN** a importação tem 3 linhas e uma é de amanhã
- **THEN** a API recusa, cita a descrição dessa linha e nenhuma das 3 é gravada
