## MODIFIED Requirements

### Requirement: Card Metas na Visão geral
A aba "Visão geral" SHALL mostrar o card "Metas" na coluna lateral, abaixo de "Gastos por categoria". Ele MUST NOT mudar com o seletor de mês nem com o filtro de tipo, e SHALL ser atualizado quando os lançamentos mudam. Se algum lançamento não carregar, o card MUST NOT mostrar valores calculados. Sem nenhuma meta, SHALL explicar para que serve e oferecer criar a primeira.

#### Scenario: Trocar o mês
- **WHEN** a pessoa troca o Período para outro mês
- **THEN** o card "Metas" continua igual

#### Scenario: Conta sem metas
- **WHEN** a conta não tem metas
- **THEN** o card mostra uma explicação curta e o botão "Nova meta"

#### Scenario: Lançamentos incompletos
- **WHEN** as compras parceladas não carregam
- **THEN** o card avisa que não conseguiu calcular as metas
