# layout-telas

## MODIFIED Requirements

### Requirement: Voltar nas telas fora das abas
Para quem entrou, "Gerenciar cartões", "Imposto de renda", "Perfil", "Usuários", "Contato" e "Política de privacidade" SHALL ter "← Voltar" no topo, no mesmo lugar. Ele SHALL levar à tela anterior do site, com o mês que estava escolhido. Para quem abriu o endereço direto, SHALL levar à aba Cartões, em "Gerenciar cartões", e à Visão geral, nas outras. No Perfil, abrir seções MUST NOT contar: ele SHALL levar à tela de antes do Perfil.

#### Scenario: Vindo da aba Cartões
- **WHEN** a pessoa está na fatura de novembro, abre "Gerenciar cartões" e clica em "← Voltar"
- **THEN** a aba Cartões abre na fatura de novembro

#### Scenario: Endereço direto
- **WHEN** a pessoa abre o endereço do Imposto de renda e clica em "← Voltar"
- **THEN** a Visão geral abre

#### Scenario: Seções do Perfil
- **WHEN** a pessoa vai de Transações para o Perfil, abre "Senha" e depois "E-mail" e clica em "← Voltar"
- **THEN** Transações abre
