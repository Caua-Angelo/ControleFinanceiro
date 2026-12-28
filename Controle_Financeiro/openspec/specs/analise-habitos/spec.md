# analise-habitos Specification

## Purpose

Mostrar na aba "Análise" os hábitos dos últimos meses fechados: quanto a pessoa gasta, investe, ganha e quanto sobra por mês em média, em quê, o que mudou, o que se repete e como ela paga.

## Requirements

### Requirement: Período da análise
A aba "Análise" SHALL usar os meses de "De" até "Até", escolhidos livremente até o mês atual, com os últimos 6 meses fechados como padrão. Os atalhos 3m, 6m, 12m, 24m e "Tudo" SHALL usar só meses fechados. Os meses antes do primeiro lançamento MUST NOT contar. Quando o mês atual fizer parte do período, a aba SHALL avisar que ele ainda não acabou. Os totais de cada mês MUST ser iguais aos da Visão geral.

#### Scenario: Mês atual fora da média
- **WHEN** hoje é 25 de dezembro de 2026 e a pessoa abre a aba
- **THEN** a análise vai de junho a novembro de 2026

#### Scenario: Período escolhido
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Maio de 2026"
- **THEN** as médias e os gráficos usam os 17 meses de janeiro de 2025 a maio de 2026

#### Scenario: Mês atual escolhido
- **WHEN** hoje é 25 de dezembro de 2026 e a pessoa escolhe Até "Dezembro de 2026"
- **THEN** dezembro entra na média e a tela avisa que dezembro ainda não acabou

#### Scenario: Conta nova
- **WHEN** o primeiro lançamento é de outubro de 2026, hoje é dezembro e o período é de 6 meses
- **THEN** a média é de 2 meses, outubro e novembro

#### Scenario: Sem mês fechado
- **WHEN** a conta não tem lançamento em nenhum mês fechado
- **THEN** a aba explica que a análise aparece depois do primeiro mês completo

#### Scenario: Período sem lançamento
- **WHEN** a conta tem meses fechados, mas o período escolhido termina antes do primeiro lançamento
- **THEN** a aba diz que não há lançamentos no período

### Requirement: No que você gasta
A aba SHALL mostrar uma rosca com as categorias com mais despesa no período, ao lado de uma lista com ícone, nome e média por mês. Com mais de 6 categorias, SHALL mostrar as 5 maiores e juntar as demais em "Outras". O centro da rosca SHALL mostrar a % da maior categoria. Clicar numa categoria SHALL abrir os gastos dela no período, e "Outras" SHALL abrir a lista das demais.

#### Scenario: Abrir uma categoria
- **WHEN** a pessoa clica em "Mercado"
- **THEN** abre a janela com os gastos de Mercado de todos os meses do período

#### Scenario: Mais de 6 categorias
- **WHEN** há gastos em 8 categorias e a pessoa clica em "Outras"
- **THEN** aparecem as 3 categorias restantes, e cada uma também abre os gastos dela

#### Scenario: Seis categorias
- **WHEN** há gastos em 6 categorias
- **THEN** as 6 aparecem pelo nome, sem "Outras"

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

### Requirement: Painel com as médias do período
A aba SHALL abrir com um painel que mostra a média por mês de gastos em destaque e as médias de receitas, investimentos e sobra, que vira "Falta" quando for negativa. O painel SHALL dizer que são médias, de quantos meses completos, e, quando o período terminar no último mês fechado, que o mês atual não conta.

#### Scenario: Média de gastos
- **WHEN** os 3 meses têm R$ 900,00, R$ 1.200,00 e R$ 1.500,00 de despesas
- **THEN** o painel mostra "Você gasta em média por mês", R$ 1.200 e "nos últimos 3 meses completos, sem contar dezembro"

### Requirement: Curvas de gastos e investimentos
O painel do topo SHALL mostrar uma curva dos gastos e outra dos investimentos, com um ponto por mês, na mesma escala. O maior, o menor e o último valor de cada curva SHALL aparecer escritos, e os outros, ao passar o mouse. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Mês mais caro
- **WHEN** agosto teve o maior gasto do período, R$ 3.745,00
- **THEN** a curva de gastos mostra "3.745" em agosto

#### Scenario: Só um mês fechado
- **WHEN** a conta tem só um mês fechado
- **THEN** cada curva vira um ponto com o valor

### Requirement: Palavra média só onde o número é média
Os blocos que mostram médias SHALL trazer a palavra "média", e o painel do topo e "No que você gasta" SHALL dizer também o período, como "últimos 6 meses". Totais, porcentagens e os valores de cada mês nas curvas MUST NOT ser chamados de média. O número de meses SHALL ser o de meses usados na conta.

#### Scenario: Período de 6 meses
- **WHEN** o período é de 6 meses e todos têm lançamento
- **THEN** "No que você gasta" diz "Média por mês nos últimos 6 meses" e "Como você paga" não fala em média

#### Scenario: Conta nova
- **WHEN** o período é de 6 meses, mas só há 2 meses fechados com lançamento
- **THEN** os textos falam em "últimos 2 meses"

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
- **THEN** o centro da rosca mostra "40%" e "dos gastos são em Lazer"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a rosca fica numa cor só e passar o mouse não muda o centro

### Requirement: Textos do período escolhido
Quando o período terminar no último mês fechado, os textos SHALL dizer "nos últimos N meses completos". Nos outros casos, SHALL dizer o primeiro e o último mês.

#### Scenario: Período antigo
- **WHEN** o período vai de janeiro a maio de 2026 e hoje é dezembro de 2026
- **THEN** o painel diz "de jan/26 a mai/26"

### Requirement: Nomes dos meses em período longo
Com mais meses do que cabem, as curvas SHALL mostrar só parte dos nomes de mês, com o ano, sem um cobrir o outro.

#### Scenario: Cinco anos no celular
- **WHEN** o período tem 60 meses numa tela de 390px
- **THEN** a curva mostra os 60 meses, e nenhum nome escrito cobre outro
