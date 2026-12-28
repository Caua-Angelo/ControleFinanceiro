## ADDED Requirements

### Requirement: Ligar e desligar o lembrete
A seção "Cartões" do Perfil SHALL ter a opção "Avisar por e-mail 3 dias antes de pagar a fatura", salva na conta assim que é mudada.

#### Scenario: Desligar
- **WHEN** a pessoa desliga a opção
- **THEN** nenhum lembrete novo é enviado, e a escolha vale em qualquer aparelho
