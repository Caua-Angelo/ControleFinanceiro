## ADDED Requirements

### Requirement: Voltar nas telas fora das abas
"Gerenciar cartões" e "Imposto de renda" SHALL ter "← Voltar" no topo. Ele SHALL levar à tela anterior do site, com o mês que estava escolhido. Para quem abriu o endereço direto, SHALL levar à aba Cartões e à Visão geral, nessa ordem.

#### Scenario: Vindo da aba Cartões
- **WHEN** a pessoa está na fatura de novembro, abre "Gerenciar cartões" e clica em "← Voltar"
- **THEN** a aba Cartões abre na fatura de novembro

#### Scenario: Endereço direto
- **WHEN** a pessoa abre o endereço do Imposto de renda e clica em "← Voltar"
- **THEN** a Visão geral abre
