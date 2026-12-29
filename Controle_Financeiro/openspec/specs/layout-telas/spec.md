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
- **THEN** Receitas, Despesas e Investimentos aparecem com cada valor inteiro numa linha

#### Scenario: Total da fatura no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px com fatura de R$ 464,00
- **THEN** o total da fatura aparece inteiro numa linha

#### Scenario: Indicadores do Resumo no computador
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** os três indicadores aparecem lado a lado numa linha

### Requirement: Nomes longos legíveis
Um nome longo (cartão ou transação) SHALL quebrar apenas entre palavras ou ser cortado com reticências; quando cortado, o nome completo MUST estar disponível ao passar o mouse e para leitores de tela.

#### Scenario: Cartão de nome longo na lista de cartões no celular
- **WHEN** o usuário abre Cartões numa tela de 390px com o cartão "Cartão Itaú Personnalité Visa Infinite"
- **THEN** o nome quebra entre palavras, sem partir nenhuma palavra no meio

#### Scenario: Cartão de nome longo na lista de transações
- **WHEN** o usuário vê, na lista de Transações no computador, uma transação feita nesse cartão
- **THEN** a linha tem a mesma altura das outras e o nome do cartão aparece cortado com reticências
- **AND** o nome completo aparece ao passar o mouse sobre ele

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
No gráfico Evolução financeira, Investimentos SHALL aparecer numa barra separada ao lado da coluna de receita e despesa, com a mesma largura dela. As colunas dos meses SHALL ficar próximas, sem esticar pela largura toda do card.

#### Scenario: Investimento do lado da coluna
- **WHEN** um mês tem receita e investimento
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa

#### Scenario: Poucos meses num card largo
- **WHEN** o gráfico mostra 6 meses no computador
- **THEN** as colunas ficam juntas no centro do card, em vez de espalhadas pela largura toda

#### Scenario: Mesma largura no mini gráfico
- **WHEN** o usuário vê a linha dos gastos do card "Resumo" em 3, 6 ou 12 meses
- **THEN** aparece a linha dos gastos, sem colunas, e nenhum mês fica cortado a partir de 360px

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
Os botões de ação das listas (Editar e Excluir) SHALL ter o mesmo tamanho e o mesmo estilo para a mesma ação em Transações e Cartões: contorno e fundo branco, roxo para Editar, vermelho para Excluir. Em Transações, "Excluir" enche de vermelho enquanto é segurado. No carnê das compras parceladas, Editar e Excluir SHALL ser botões de ícone com nome acessível. O fundo roxo cheio MUST ficar reservado à ação principal de cada tela e à próxima parcela a pagar.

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

### Requirement: Uso por teclado e leitor de tela
Nas telas logadas, o primeiro Tab SHALL chegar em "Pular para o conteúdo". Toda tela SHALL ter um título principal. Todo campo SHALL ter um nome para o leitor de tela, e o nome de um botão MUST conter o texto que aparece nele. Botões e links pequenos SHALL ter pelo menos 24px de altura.

#### Scenario: Pular o menu
- **WHEN** a pessoa aperta Tab ao abrir uma tela logada e depois Enter
- **THEN** o foco vai para o conteúdo, sem passar pelo menu

#### Scenario: Dia do calendário
- **WHEN** o leitor de tela chega num dia do calendário
- **THEN** ele lê a data, a quantidade de lançamentos e os lançamentos que aparecem no dia

#### Scenario: Extrato da fatura
- **WHEN** a pessoa usa o Tab na aba Cartões do computador
- **THEN** a lista de compras recebe o foco e rola com as setas

### Requirement: Visão geral sem avisos do WAVE
Na Visão geral, nenhuma letra SHALL ter 10px ou menos, os valores grandes dos totais MUST NOT ser parágrafos, e nenhuma dica SHALL repetir um texto do próprio elemento.

#### Scenario: Medidor da meta
- **WHEN** a pessoa tem uma meta com prazo ou sem prazo
- **THEN** o número e o "%" do medidor têm pelo menos 11px

#### Scenario: Valores dos totais
- **WHEN** a pessoa avalia a Visão geral com o WAVE
- **THEN** os valores dos totais não aparecem como possíveis títulos

### Requirement: Voltar nas telas fora das abas
"Gerenciar cartões" e "Imposto de renda" SHALL ter "← Voltar" no topo. Ele SHALL levar à tela anterior do site, com o mês que estava escolhido. Para quem abriu o endereço direto, SHALL levar à aba Cartões e à Visão geral, nessa ordem.

#### Scenario: Vindo da aba Cartões
- **WHEN** a pessoa está na fatura de novembro, abre "Gerenciar cartões" e clica em "← Voltar"
- **THEN** a aba Cartões abre na fatura de novembro

#### Scenario: Endereço direto
- **WHEN** a pessoa abre o endereço do Imposto de renda e clica em "← Voltar"
- **THEN** a Visão geral abre

### Requirement: Cabeçalho e barra do Resumo numa faixa só
No Resumo, as abas e os filtros SHALL ficar dentro do cabeçalho do site, sem um card separado abaixo dele. A partir de 1800px de largura, logo, abas, filtros e menu SHALL ficar numa linha só. Abaixo disso, logo e menu SHALL ficar em cima, e abas e filtros embaixo, dentro do mesmo cabeçalho. Sobre o fundo escuro do cabeçalho, as abas, os filtros e as listas que eles abrem SHALL usar as cores do modo escuro, também no modo claro. As outras telas logadas MUST NOT mudar.

#### Scenario: Tela larga
- **WHEN** o usuário abre o Resumo numa janela de 1920px
- **THEN** o logo, as cinco abas, o olhinho, o seletor de mês, o filtro de tipo, "Limpar filtros", Perfil, Sair e o botão de tema aparecem numa linha só, no cabeçalho

#### Scenario: Notebook
- **WHEN** o usuário abre o Resumo numa janela de 1440px
- **THEN** o logo e o menu ficam na linha de cima do cabeçalho, e as abas e os filtros na de baixo, sem card separado

#### Scenario: Celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** o cabeçalho mostra o logo, o botão de tema e o menu em cima, as cinco abas numa linha e os filtros embaixo
- **AND** ao rolar a página, o cabeçalho sobe junto com ela

#### Scenario: Rolar no computador
- **WHEN** o usuário rola o Resumo numa janela de 1440px
- **THEN** o cabeçalho, com as abas e os filtros, continua preso no topo da tela

#### Scenario: Modo claro
- **WHEN** o usuário abre o Resumo no modo claro
- **THEN** o cabeçalho continua escuro, e as abas e os filtros dentro dele aparecem com as cores do modo escuro

#### Scenario: Outra tela
- **WHEN** o usuário abre o Perfil
- **THEN** o cabeçalho tem só o logo e o menu, como antes
