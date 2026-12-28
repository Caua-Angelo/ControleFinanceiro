## MODIFIED Requirements

### Requirement: Painel com as médias do período
A aba SHALL abrir com um painel que mostra a média por mês de gastos em destaque e as médias de receitas, investimentos e sobra, que vira "Falta" quando for negativa. O painel SHALL dizer que são médias, de quantos meses completos, e, quando o período terminar no último mês fechado, que o mês atual não conta.

#### Scenario: Média de gastos
- **WHEN** os 3 meses têm R$ 900,00, R$ 1.200,00 e R$ 1.500,00 de despesas
- **THEN** o painel mostra "Você gasta em média por mês", R$ 1.200 e "nos últimos 3 meses completos, sem contar dezembro"

### Requirement: Categoria da fatia apontada
As roscas da Análise SHALL mostrar no centro o nome e a % da fatia sob o mouse ou tocada e voltar ao conteúdo normal quando o mouse sair. Em "No que você gasta", o ícone de cada categoria SHALL ter a cor da fatia dela.

#### Scenario: Mouse numa fatia
- **WHEN** a pessoa passa o mouse na fatia de Lazer, com 40% dos gastos
- **THEN** o centro da rosca mostra "40%" e "dos gastos são em Lazer"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a rosca fica numa cor só e passar o mouse não muda o centro

### Requirement: Textos do período escolhido
Quando o período terminar no último mês fechado, os textos SHALL dizer "nos últimos N meses completos". Nos outros casos, SHALL dizer o primeiro e o último mês.

#### Scenario: Período antigo
- **WHEN** o período vai de janeiro a maio de 2026 e hoje é dezembro de 2026
- **THEN** o painel diz "de jan/26 a mai/26"
