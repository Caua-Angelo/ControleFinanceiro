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

### Requirement: Painel com as médias do período
A aba SHALL abrir com um painel que mostra a média por mês de gastos em destaque e as médias de receitas, investimentos e sobra, que vira "Falta" quando for negativa. O painel SHALL dizer que são médias e de quantos meses.

#### Scenario: Média de gastos
- **WHEN** os 3 meses têm R$ 900,00, R$ 1.200,00 e R$ 1.500,00 de despesas
- **THEN** o painel mostra "Você gasta em média por mês", R$ 1.200 e "nos últimos 3 meses"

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
- **THEN** o centro da rosca mostra "40%" e "é Lazer"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a rosca fica numa cor só e passar o mouse não muda o centro

### Requirement: Proventos no painel do topo
O painel do topo da Análise SHALL ter um botão com "Gastos e investimentos" e "Proventos", e SHALL abrir em "Gastos e investimentos". Proventos são as Receitas da categoria "Rendimentos". O botão MUST NOT aparecer quando a conta não tem nenhum provento.

#### Scenario: Abrir os proventos
- **WHEN** a pessoa clica em "Proventos"
- **THEN** o painel troca as curvas pelas barras de proventos, e o resto da aba continua igual

#### Scenario: Conta sem proventos
- **WHEN** a conta não tem Receita na categoria "Rendimentos"
- **THEN** o painel mostra só gastos e investimentos, sem o botão

### Requirement: Proventos recebidos e a receber por mês
O gráfico SHALL ter uma barra por mês, com tantos meses para trás e para a frente quanto o período escolhido, e o mês atual no meio. O provento com data até hoje SHALL contar como recebido, em barra cheia, e o de data futura como a receber, em barra tracejada. Um mês com os dois SHALL empilhar as duas partes. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Período de 6 meses
- **WHEN** hoje é 27 de dezembro de 2026 e o período é de 6 meses
- **THEN** o gráfico vai de junho de 2026 a junho de 2027

#### Scenario: Mês com os dois
- **WHEN** hoje é dia 15, um provento de R$ 10,00 caiu no dia 5 e outro de R$ 20,00 cai no dia 25
- **THEN** a barra do mês tem R$ 10,00 cheios e R$ 20,00 tracejados

#### Scenario: Doze meses
- **WHEN** o período é de 12 meses
- **THEN** nenhum número escrito cobre outro, e o valor de cada mês aparece ao apontar para ele

### Requirement: Totais dos proventos
Em "Proventos", o painel SHALL destacar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, com o mês do último pagamento. SHALL mostrar também o total recebido nos meses do gráfico e o total do próximo mês. Quando não houver nada a receber, o destaque SHALL ser o total recebido.

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o texto diz "até ago/28"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o destaque mostra quanto foi recebido nos meses do gráfico

### Requirement: Pagamentos de cada mês
O painel SHALL listar os 3 próximos pagamentos, com dia, ativo e valor com centavos. Apontar, tocar ou focar um mês pelo teclado SHALL mostrar os pagamentos desse mês no lugar.

#### Scenario: Apontar um mês
- **WHEN** a pessoa passa o mouse em fevereiro
- **THEN** a lista mostra os pagamentos de fevereiro e volta aos próximos quando o mouse sai

### Requirement: Proventos com os valores escondidos
Com o olhinho fechado, o painel de proventos MUST NOT mostrar valores, e as barras dos meses com provento SHALL ter a mesma altura.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** os totais e os pagamentos viram "R$ ••••" e as barras não revelam proporções
