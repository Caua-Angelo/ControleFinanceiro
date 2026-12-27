## ADDED Requirements

### Requirement: Números das curvas sem sobreposição
Cada número escrito nas curvas SHALL ficar acima do ponto dele e MUST NOT cobrir o nome de um mês, outro número escrito nem o ponto de outro número escrito. Quando não houver lugar para todos, os números do último mês SHALL continuar escritos, e o que não couber SHALL aparecer ao passar o mouse.

#### Scenario: Mês sem investimento
- **WHEN** setembro teve R$ 0,00 de investimentos e a curva de gastos passa logo acima
- **THEN** o "0" aparece em cima da bolinha, e a palavra "set" fica livre embaixo

#### Scenario: Doze meses no celular
- **WHEN** o período é de 12 meses, a tela é de celular e o maior valor é o do mês antes do último
- **THEN** nenhum número escrito cobre outro

### Requirement: Categoria da fatia apontada
As roscas da Análise SHALL mostrar no centro o nome e a % da fatia sob o mouse ou tocada e voltar ao conteúdo normal quando o mouse sair. Em "No que você gasta", o ícone de cada categoria SHALL ter a cor da fatia dela.

#### Scenario: Mouse numa fatia
- **WHEN** a pessoa passa o mouse na fatia de Lazer, com 40% dos gastos
- **THEN** o centro da rosca mostra "40%" e "é Lazer"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a rosca fica numa cor só e passar o mouse não muda o centro
