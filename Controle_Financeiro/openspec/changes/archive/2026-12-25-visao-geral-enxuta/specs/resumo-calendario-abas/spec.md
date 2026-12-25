## REMOVED Requirements

### Requirement: Coluna lateral da Visão geral
**Reason**: a coluna deixa de ter a fatura e as últimas transações, e o "Ver todas" sai com elas.
**Migration**: a nova lista de cards está em "Cards da coluna lateral".

## ADDED Requirements

### Requirement: Cards da coluna lateral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar, nesta ordem: mini gráfico de evolução dos meses com seletor 3m/6m/12m (receita com a parte gasta preenchida e investimento ao lado; clicar num mês escolhe o Período), o card "Gastos por categoria" e o card "Metas". A Visão geral MUST NOT ter cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Evolução", "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

## MODIFIED Requirements

### Requirement: Endereço antigo de transações
O endereço `/transacao` SHALL redirecionar para `/?aba=transacoes`, e o link "Parceladas →" da aba Cartões SHALL abrir `/?aba=transacoes&lista=parceladas`, com o seletor em "Parceladas".

#### Scenario: Link antigo
- **WHEN** o usuário abre `/transacao`
- **THEN** o Resumo abre com a aba "Transações" selecionada

#### Scenario: Parceladas pela fatura
- **WHEN** o usuário clica em "Parceladas →" na aba Cartões
- **THEN** a aba "Transações" abre com o seletor em "Parceladas"

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar ao lado do título "Calendário de lançamentos" o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados. A barra de abas e filtros MUST NOT mostrar esse botão.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais e no calendário do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e o total da aba Cartões é atualizado

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o botão fica à direita do título do calendário e não causa rolagem horizontal

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" fica no card que pede para escolher um mês

### Requirement: Card Metas na Visão geral
A aba "Visão geral" SHALL mostrar o card "Metas" na coluna lateral, abaixo de "Gastos por categoria". Ele MUST NOT mudar com o seletor de mês nem com o filtro de tipo. Sem nenhuma meta, SHALL explicar para que serve e oferecer criar a primeira.

#### Scenario: Trocar o mês
- **WHEN** a pessoa troca o Período para outro mês
- **THEN** o card "Metas" continua igual

#### Scenario: Conta sem metas
- **WHEN** a conta não tem metas
- **THEN** o card mostra uma explicação curta e o botão "Nova meta"
