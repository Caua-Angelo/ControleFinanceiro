# Spec Delta

## ADDED Requirements

### Requirement: Card Orçamento na Visão geral
A Visão geral SHALL mostrar, abaixo do calendário, o card "Orçamento" com as categorias que têm limite, da mais perto de estourar para a mais folgada. Cada uma mostra o gasto, o limite, uma barra e quanto falta ou passou. A barra SHALL ser verde até 80%, amarela acima de 80% até 100% e vermelha acima de 100%. O filtro de tipo MUST NOT mudar o card.

#### Scenario: Dentro do limite
- **WHEN** o gasto do mês em "Lazer" é R$ 120,00 de um limite de R$ 300,00
- **THEN** a barra fica verde em 40% e o texto diz que restam R$ 180,00

#### Scenario: Passou do limite
- **WHEN** o gasto é R$ 860,00 de um limite de R$ 800,00
- **THEN** a barra fica cheia e vermelha, e o texto diz que passou R$ 60,00

#### Scenario: Nenhum limite
- **WHEN** a conta não tem limite definido
- **THEN** o card explica para que serve e oferece "Definir limites"

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card pede para escolher um mês

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** os valores, as porcentagens e o tamanho das barras não aparecem
