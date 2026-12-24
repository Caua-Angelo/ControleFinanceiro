# layout-telas Specification

## Purpose

Define como as telas logadas do Octapod organizam o conteúdo em cards, para que tenham a mesma largura, o mesmo desenho e fiquem legíveis tanto no computador quanto no celular.

## Requirements

### Requirement: Mesma largura de conteúdo em todas as telas logadas
O Resumo, Transações, Cartões e Perfil SHALL usar a mesma largura máxima de conteúdo, de 1600px, centralizada, e o mesmo espaçamento lateral em cada faixa de largura de tela.

#### Scenario: Trocar de tela no computador
- **WHEN** o usuário, numa janela de 1440px, navega entre Resumo, Transações, Cartões e Perfil
- **THEN** a borda esquerda e a borda direita dos cards ficam na mesma posição nas quatro telas
- **AND** o conteúdo ocupa quase a largura toda da janela, com só uma margem estreita do fundo dos dois lados

### Requirement: Valores em reais não quebram
Um valor em reais (por exemplo "R$ 7.700,00") MUST aparecer inteiro numa só linha em qualquer card, nas larguras a partir de 360px.

#### Scenario: Indicadores do Resumo no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** Receitas, Despesas, Investimentos e Saldo final aparecem um por linha, cada valor inteiro numa linha

#### Scenario: Total da fatura no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px com fatura de R$ 464,00
- **THEN** o total da fatura aparece inteiro numa linha

#### Scenario: Indicadores do Resumo no computador
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** os quatro indicadores aparecem lado a lado numa linha

### Requirement: Nomes longos legíveis
Um nome longo (cartão ou transação) SHALL quebrar apenas entre palavras ou ser cortado com reticências; quando cortado, o nome completo MUST estar disponível ao passar o mouse e para leitores de tela.

#### Scenario: Cartão de nome longo na lista de cartões no celular
- **WHEN** o usuário abre Cartões numa tela de 390px com o cartão "Cartão Itaú Personnalité Visa Infinite"
- **THEN** o nome quebra entre palavras, sem partir nenhuma palavra no meio

#### Scenario: Cartão de nome longo na lista de transações
- **WHEN** o usuário vê, na lista de Transações no computador, uma transação feita nesse cartão
- **THEN** a linha tem a mesma altura das outras e o nome do cartão aparece cortado com reticências
- **AND** o nome completo aparece ao passar o mouse sobre ele

### Requirement: Colunas do Resumo sem espaço vazio
No computador, o Resumo SHALL mostrar Evolução financeira e Últimas transações lado a lado, cada uma com metade da largura e a mesma altura, sem área branca vazia em nenhum dos dois cards, e Fatura do mês abaixo, na largura toda. No celular, os cards SHALL ficar um embaixo do outro.

#### Scenario: Evolução e Últimas transações lado a lado
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** Evolução financeira e Últimas transações têm a mesma largura, começam e terminam na mesma altura
- **AND** Fatura do mês aparece abaixo dos dois, na largura toda

#### Scenario: Mais transações do que cabem no card
- **WHEN** a lista de Últimas transações é mais alta que o card Evolução financeira
- **THEN** a lista rola dentro do card de Últimas transações, e nenhum dos dois cards fica com bloco branco vazio

### Requirement: Gráfico de evolução com receita e despesa na mesma coluna
O gráfico Evolução financeira SHALL mostrar, por mês, uma coluna só para receita e despesa: a altura da coluna é a receita, e o vermelho da despesa cobre, a partir da base, só a parte da receita que foi gasta. O Saldo acumulado MUST NOT aparecer no gráfico, na legenda nem na dica ao passar o mouse.

#### Scenario: Mês em que se gastou parte da receita
- **WHEN** um mês tem R$ 5.000 de receita e R$ 3.000 de despesa
- **THEN** a coluna do mês tem a altura de R$ 5.000, com os 60% de baixo em vermelho e o resto em verde

#### Scenario: Mês em que a despesa passou da receita
- **WHEN** um mês tem R$ 1.000 de receita e R$ 1.500 de despesa
- **THEN** a coluna fica toda vermelha, com a altura de R$ 1.500

#### Scenario: Passar o mouse num mês do gráfico
- **WHEN** o usuário passa o mouse sobre um mês do gráfico Evolução financeira
- **THEN** a dica mostra Receitas, Despesas, Investimentos e o % da receita gasto naquele mês, sem Saldo acumulado
- **AND** num mês sem receita, o % aparece como "—"

### Requirement: Colunas do gráfico de evolução juntas e com a mesma largura
No gráfico Evolução financeira e no mini card "Evolução" da Visão geral, Investimentos SHALL aparecer numa barra separada ao lado da coluna de receita e despesa, com a mesma largura dela. No gráfico Evolução financeira, as colunas dos meses SHALL ficar próximas, sem esticar pela largura toda do card.

#### Scenario: Investimento do lado da coluna
- **WHEN** um mês tem receita e investimento
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa

#### Scenario: Poucos meses num card largo
- **WHEN** o gráfico mostra 6 meses no computador
- **THEN** as colunas ficam juntas no centro do card, em vez de espalhadas pela largura toda

#### Scenario: Mesma largura no mini gráfico
- **WHEN** o usuário vê o mini card "Evolução" da Visão geral em 3, 6 ou 12 meses
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa, sem cortar nenhum mês a partir de 360px

### Requirement: Gráficos legíveis no celular
Os gráficos do Resumo SHALL continuar legíveis numa tela de 390px: valores curtos no eixo, eixo de valores sempre visível, legenda inteira e barras com largura mínima, rolando na horizontal quando os meses não cabem.

#### Scenario: Evolução de 12 meses no celular
- **WHEN** o usuário escolhe 12 meses no gráfico Evolução financeira numa tela de 390px
- **THEN** o gráfico rola na horizontal dentro do card, começando pelos meses mais recentes
- **AND** o eixo de valores e a legenda continuam visíveis enquanto o gráfico rola

#### Scenario: Valores no eixo
- **WHEN** o eixo de um gráfico do Resumo mostra R$ 1.500
- **THEN** o rótulo aparece como "R$ 1,5 mil"

### Requirement: Mesmo seletor de mês no Resumo
O "Mês da fatura" SHALL usar o mesmo seletor de mês e ano do filtro de Período do Resumo.

#### Scenario: Escolher o mês da fatura
- **WHEN** o usuário abre o seletor de Mês da fatura
- **THEN** aparece o mesmo seletor de mês e ano usado no Período, e a fatura mostrada passa a ser a do mês escolhido

### Requirement: Imagem do cartão
Na lista de Cartões, um cartão sem imagem SHALL mostrar um ícone de cartão no lugar da imagem, e no celular a imagem ou o ícone MUST ficar acima do nome.

#### Scenario: Cartão sem imagem
- **WHEN** o usuário abre Cartões e um cartão não tem imagem cadastrada
- **THEN** aparece o ícone de cartão, sem texto alternativo quebrado

#### Scenario: Lista de cartões no celular
- **WHEN** o usuário abre Cartões numa tela de 390px
- **THEN** a imagem do cartão fica acima do nome, e o nome usa a largura toda do card

### Requirement: Botões de ação iguais nas listas
Os botões de ação das listas (Editar e Excluir) SHALL ter o mesmo tamanho e o mesmo estilo para a mesma ação em Transações e Cartões: contorno e fundo branco, roxo para Editar, vermelho para Excluir. No carnê das compras parceladas, Editar e Excluir SHALL ser botões de ícone com nome acessível. O fundo roxo cheio MUST ficar reservado à ação principal de cada tela e à próxima parcela a pagar.

#### Scenario: Editar e Excluir em telas diferentes
- **WHEN** o usuário compara o botão Editar de Cartões com o de Transações
- **THEN** os dois têm o mesmo tamanho, cor e formato, e o mesmo vale para Excluir

#### Scenario: Ação principal se destaca das ações da lista
- **WHEN** o usuário abre Cartões
- **THEN** o botão de cadastrar cartão tem fundo roxo cheio
- **AND** os botões Editar e Excluir da lista têm fundo branco com contorno roxo e vermelho

### Requirement: Mesmo card de seção nas telas logadas
Cada bloco de conteúdo das telas logadas SHALL ser apresentado num card com fundo branco, borda, cantos arredondados e espaçamento interno iguais, e com o cabeçalho no mesmo formato: sobretítulo opcional, título, descrição opcional e ações à direita.

#### Scenario: Cada tipo de card com identidade própria
- **WHEN** o usuário abre o Resumo, Transações ou Cartões
- **THEN** cada card tem um selo de ícone ao lado do título, os formulários de cadastro têm uma faixa roxa no topo, a Fatura do mês tem cabeçalho escuro e os indicadores do Resumo têm fundo levemente tingido e faixa na cor de Receitas, Despesas e Investimentos
- **AND** todo texto continua com contraste de pelo menos 4,5:1

#### Scenario: Cartões com o mesmo card do Resumo
- **WHEN** o usuário abre Cartões
- **THEN** os blocos têm o mesmo fundo branco, borda e tamanho de título dos blocos do Resumo e de Transações
