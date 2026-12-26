## MODIFIED Requirements

### Requirement: Seu mês típico
A aba SHALL abrir com um painel que mostra a média por mês de gastos em destaque e as médias de receitas, investimentos e sobra. O painel SHALL dizer de que mês a que mês vai a média.

#### Scenario: Média de gastos
- **WHEN** os 3 meses têm R$ 900,00, R$ 1.200,00 e R$ 1.500,00 de despesas
- **THEN** "Você gasta por mês" mostra R$ 1.200

### Requirement: Gastos e investimentos mês a mês
O painel do topo SHALL mostrar uma curva dos gastos e outra dos investimentos, com um ponto por mês, na mesma escala. O maior, o menor e o último valor de cada curva SHALL aparecer escritos. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Mês mais caro
- **WHEN** agosto teve o maior gasto do período, R$ 3.745,00
- **THEN** a curva de gastos mostra "3.745" em agosto

#### Scenario: Só um mês fechado
- **WHEN** a conta tem só um mês fechado
- **THEN** cada curva vira um ponto com o valor

### Requirement: No que você gasta
A aba SHALL mostrar uma rosca com as 5 categorias com mais despesa no período e "Outras", ao lado de uma lista com ícone, nome e média por mês. O centro da rosca SHALL mostrar a % da maior categoria. Clicar numa categoria SHALL abrir os gastos dela no período, e "Outras" SHALL abrir a lista das demais.

#### Scenario: Abrir uma categoria
- **WHEN** a pessoa clica em "Mercado"
- **THEN** abre a janela com os gastos de Mercado de todos os meses do período

#### Scenario: Mais de 5 categorias
- **WHEN** há gastos em 8 categorias e a pessoa clica em "Outras"
- **THEN** aparecem as 3 categorias restantes, e cada uma também abre os gastos dela

### Requirement: No que você investe
A aba SHALL mostrar uma rosca com o total investido no período, a % de cada categoria de investimento e os 3 ativos com mais dinheiro aplicado, com o valor. Os ativos são agrupados pela descrição sem diferenciar maiúsculas e acentos.

#### Scenario: Mesmo ativo em dois meses
- **WHEN** há R$ 300,00 em "MXRF11" em outubro e R$ 200,00 em "mxrf11" em novembro
- **THEN** aparece um ativo só, com R$ 500

### Requirement: O que mudou
A aba SHALL comparar os gastos por categoria do último mês fechado com a média dos outros meses do período e mostrar as 4 maiores diferenças, cada uma com ícone, seta e o texto "a mais em" ou "a menos em".

#### Scenario: Categoria que subiu
- **WHEN** Lazer teve R$ 160,00 em novembro e média de R$ 100,00 nos meses antes
- **THEN** aparece R$ 60 "a mais em Lazer", com a seta para cima

### Requirement: Gastos que se repetem
A aba SHALL mostrar os 6 maiores gastos com a mesma descrição em pelo menos metade dos meses, e no mínimo em 3, com a média dos meses em que apareceram. Parcelas MUST NOT entrar.

#### Scenario: Assinatura
- **WHEN** "Spotify" aparece em 5 dos 6 meses
- **THEN** ele aparece com a média dele

### Requirement: Como você paga
A aba SHALL mostrar a % dos gastos em cada cartão, com a imagem do cartão, e em "Sem cartão", com um desenho de dinheiro. Cartão sem imagem cadastrada SHALL usar o ícone padrão de cartão.

#### Scenario: Cartão e fora dele
- **WHEN** o período tem R$ 600,00 no Nubank e R$ 400,00 sem cartão
- **THEN** a imagem do Nubank aparece com 60% e "Sem cartão" com 40%

### Requirement: Valores escondidos na análise
Com o olhinho fechado, a aba MUST NOT mostrar valores, porcentagens nem o tamanho das fatias das roscas. As curvas SHALL manter o desenho, sem números.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** as médias viram "R$ ••••", as roscas ficam numa cor só e as curvas ficam sem números
