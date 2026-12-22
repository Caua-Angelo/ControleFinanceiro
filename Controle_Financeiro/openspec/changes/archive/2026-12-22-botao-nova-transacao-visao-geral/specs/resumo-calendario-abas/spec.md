# Spec Delta

## ADDED Requirements

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar na barra de abas e filtros, à esquerda do olhinho, o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais, no calendário e nas últimas transações do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e a fatura da Visão geral é atualizada

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o botão ocupa a largura da barra, na linha acima do olhinho, e não causa rolagem horizontal
