# analise-habitos Specification

## Purpose

Mostrar na aba "Análise" os hábitos dos últimos meses fechados: quanto a pessoa gasta, investe, ganha e quanto sobra por mês em média, em quê, o que mudou, o que se repete e como ela paga.

## Requirements

### Requirement: Período da análise
A aba "Análise" SHALL usar os últimos 3, 6 ou 12 meses fechados, com 6 como padrão. O mês atual e os meses antes do primeiro lançamento MUST NOT contar. Os totais de cada mês MUST ser iguais aos da Visão geral.

#### Scenario: Mês atual fora da média
- **WHEN** hoje é 25 de dezembro de 2026 e o período é de 6 meses
- **THEN** a análise vai de junho a novembro de 2026

#### Scenario: Conta nova
- **WHEN** o primeiro lançamento é de outubro de 2026, hoje é dezembro e o período é de 6 meses
- **THEN** a média é de 2 meses, outubro e novembro

#### Scenario: Sem mês fechado
- **WHEN** a conta não tem lançamento em nenhum mês fechado
- **THEN** a aba explica que a análise aparece depois do primeiro mês completo

### Requirement: Seu mês típico
A aba SHALL mostrar a média por mês de gastos, investimentos, receitas e sobra. Gastos, investimentos e sobra SHALL trazer a % da receita média, quando houver receita. A diferença para o período anterior de mesmo tamanho SHALL aparecer só quando houver gasto lançado desde o começo dele.

#### Scenario: Média de gastos
- **WHEN** os 3 meses têm R$ 900,00, R$ 1.200,00 e R$ 1.500,00 de despesas e R$ 2.400,00 de receita cada
- **THEN** "Você gasta" mostra R$ 1.200,00 e 50% do que ganha

#### Scenario: Sem histórico para comparar
- **WHEN** o período é de 12 meses e o primeiro gasto lançado é de 13 meses atrás
- **THEN** a diferença para o período anterior não aparece

### Requirement: Gastos e investimentos mês a mês
A aba SHALL mostrar um gráfico de colunas dos gastos e outro dos investimentos, com uma coluna por mês e a linha da média. O de gastos SHALL dizer o mês mais caro e o mais barato, e o de investimentos, em quantos meses houve investimento.

#### Scenario: Meses com investimento
- **WHEN** houve investimento em 5 dos 6 meses
- **THEN** o card diz "Você investiu em 5 de 6 meses"

### Requirement: No que você gasta
A aba SHALL mostrar as 6 categorias com mais despesa no período, com a média por mês e a % do total, e "Ver mais" para as outras. Clicar numa categoria SHALL abrir os gastos dela no período.

#### Scenario: Abrir uma categoria
- **WHEN** a pessoa clica em "Mercado"
- **THEN** abre a janela com os gastos de Mercado de todos os meses do período

### Requirement: No que você investe
A aba SHALL mostrar o total e a % de cada categoria de investimento e os 5 ativos com mais dinheiro aplicado, agrupados pela descrição sem diferenciar maiúsculas e acentos.

#### Scenario: Mesmo ativo em dois meses
- **WHEN** há R$ 300,00 em "MXRF11" em outubro e R$ 200,00 em "mxrf11" em novembro
- **THEN** aparece uma linha só, com R$ 500,00

### Requirement: O que mudou
A aba SHALL comparar os gastos por categoria do último mês fechado com a média dos outros meses do período e mostrar as 5 maiores diferenças, com seta para cima ou para baixo.

#### Scenario: Categoria que subiu
- **WHEN** Lazer teve R$ 160,00 em novembro e média de R$ 100,00 nos meses antes
- **THEN** Lazer aparece com a seta para cima e R$ 60

### Requirement: Gastos que se repetem
A aba SHALL mostrar os 5 maiores gastos com a mesma descrição em pelo menos metade dos meses, e no mínimo em 3, com a média dos meses em que apareceram. Parcelas MUST NOT entrar.

#### Scenario: Assinatura
- **WHEN** "Spotify" aparece em 5 dos 6 meses
- **THEN** ele está na lista com "em 5 de 6 meses"

### Requirement: Como você paga
A aba SHALL mostrar o total e a % dos gastos em cada cartão e em "Sem cartão".

#### Scenario: Cartão e fora dele
- **WHEN** o período tem R$ 600,00 no Nubank e R$ 400,00 sem cartão
- **THEN** "Nubank" aparece com 60% e "Sem cartão" com 40%

### Requirement: Valores escondidos na análise
Com o olhinho fechado, a aba MUST NOT mostrar valores, porcentagens nem o tamanho das barras de %. As colunas mês a mês SHALL manter o desenho, sem números.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** as médias viram "R$ ••••" e as colunas ficam sem números
