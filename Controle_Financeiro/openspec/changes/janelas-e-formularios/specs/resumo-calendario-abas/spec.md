## MODIFIED Requirements

### Requirement: Fechar o modal de edição
O modal de editar transação ou compra parcelada SHALL ter um botão X no canto superior direito e fechar também com Esc e com clique fora, sem salvar. Com algo alterado, SHALL perguntar antes de descartar. Enquanto a edição está sendo salva, nenhum deles pode fechar o modal.

#### Scenario: Fechar pelo X ou por Esc
- **WHEN** o modal de edição está aberto, com um campo alterado, e a pessoa clica no X ou aperta Esc
- **THEN** o site pergunta se pode descartar e, com "Descartar", o modal fecha e a transação continua como estava

#### Scenario: Fechar durante o salvamento
- **WHEN** a pessoa clicou em "Salvar" e a API ainda não respondeu
- **THEN** o X fica desabilitado e o Esc não fecha o modal

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar ao lado do título "Calendário de transações" o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados. A barra de abas e filtros MUST NOT mostrar esse botão.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais e no calendário do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e o total da aba Cartões é atualizado

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X, clica fora ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada, e o que foi digitado volta ao abri-lo de novo

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o botão fica à direita do título do calendário e não causa rolagem horizontal

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" fica no card que pede para escolher um mês
