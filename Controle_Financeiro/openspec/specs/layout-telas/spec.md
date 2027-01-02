# layout-telas Specification

## Purpose

Define como as telas logadas do Octapod organizam o conteúdo numa folha única, para que tenham a mesma largura e fiquem legíveis tanto no computador quanto no celular.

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
- **THEN** Receitas, Despesas, Investimentos e Saldo aparecem com cada valor inteiro numa linha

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
Para quem entrou, "Gerenciar cartões", "Imposto de renda", "Perfil", "Usuários", "Contato" e "Política de privacidade" SHALL ter "← Voltar" no topo, no mesmo lugar. Ele SHALL levar à tela anterior do site, com o mês que estava escolhido. Para quem abriu o endereço direto, SHALL levar à aba Cartões, em "Gerenciar cartões", e à Visão geral, nas outras. No Perfil, abrir seções MUST NOT contar: ele SHALL levar à tela de antes do Perfil.

#### Scenario: Vindo da aba Cartões
- **WHEN** a pessoa está na fatura de novembro, abre "Gerenciar cartões" e clica em "← Voltar"
- **THEN** a aba Cartões abre na fatura de novembro

#### Scenario: Endereço direto
- **WHEN** a pessoa abre o endereço do Imposto de renda e clica em "← Voltar"
- **THEN** a Visão geral abre

#### Scenario: Seções do Perfil
- **WHEN** a pessoa vai de Transações para o Perfil, abre "Senha" e depois "E-mail" e clica em "← Voltar"
- **THEN** Transações abre

### Requirement: Cabeçalho só com navegação e conta
O cabeçalho das telas logadas SHALL ter o logo à esquerda e, à direita, o olhinho, o botão de tema e o menu da conta. As cinco abas SHALL ficar nele em toda tela: a partir de 1280px, na mesma linha; de 640px a 1279px, embaixo do logo. Abaixo de 640px, elas MUST NOT aparecer nele. O mês e os filtros MUST NOT ficar no cabeçalho. As abas, a faixa do mês e as listas que eles abrem SHALL usar sempre as cores do modo escuro.

#### Scenario: Computador
- **WHEN** o usuário abre o Resumo numa janela de 1280px ou mais
- **THEN** o logo, as cinco abas, o olhinho, o botão de tema e o menu da conta aparecem numa linha só

#### Scenario: Celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** o cabeçalho mostra o logo, o olhinho, o botão de tema e o menu da conta, sem as abas
- **AND** ao rolar a página, o cabeçalho sobe junto com ela

#### Scenario: Rolar no computador
- **WHEN** o usuário rola o Resumo numa janela de 1440px
- **THEN** o cabeçalho, com as abas, continua preso no topo da tela

#### Scenario: Modo claro
- **WHEN** o usuário abre o Resumo no modo claro, no computador
- **THEN** o cabeçalho continua escuro, e as abas e a faixa do mês aparecem com as cores do modo escuro

#### Scenario: Outra tela
- **WHEN** o usuário abre o Perfil numa janela de 1366px
- **THEN** o cabeçalho mostra as cinco abas, nenhuma marcada, e clicar em "Cartões" abre a aba Cartões

#### Scenario: Tablet
- **WHEN** o usuário abre o Resumo numa tela de 768px
- **THEN** as cinco abas aparecem numa linha embaixo do logo, e não há menu de baixo

### Requirement: Menu de baixo no celular
Abaixo de 640px, todas as telas com o cabeçalho do site SHALL ter um menu fixo embaixo com "Geral", "Transações", o botão "+", "Cartões", "Análise" e "Invest.", nessa ordem. A aba aberta SHALL ficar marcada, também para o leitor de tela. O menu MUST NOT cobrir o fim da página, uma janela aberta nem um aviso, e SHALL sumir enquanto a pessoa digita num campo. Cada opção SHALL ter pelo menos 44px de altura.

#### Scenario: Trocar de aba com a página rolada
- **WHEN** a pessoa está no meio da Visão geral numa tela de 390px e toca em "Cartões"
- **THEN** a aba Cartões abre, e "Cartões" fica marcado no menu

#### Scenario: Cadastrar em qualquer aba
- **WHEN** a pessoa está em Investimentos no celular, toca no "+", preenche e salva
- **THEN** a transação é criada, e a aba Investimentos continua aberta

#### Scenario: Cadastrar a partir de outra tela
- **WHEN** a pessoa está no Perfil no celular e toca no "+"
- **THEN** a Visão geral abre com o cadastro de transação aberto

#### Scenario: Tela fora das abas
- **WHEN** a pessoa abre "Gerenciar cartões" no celular
- **THEN** o menu de baixo aparece, sem nenhuma opção marcada

#### Scenario: Fim da página
- **WHEN** a pessoa rola até o fim de uma tela no celular
- **THEN** o rodapé aparece inteiro acima do menu

#### Scenario: Digitar
- **WHEN** a pessoa toca no campo "Buscar" no celular
- **THEN** o menu some, e volta quando ela sai do campo

#### Scenario: Celular estreito
- **WHEN** a pessoa abre o site numa tela de 320px
- **THEN** os cinco nomes e o "+" aparecem inteiros, sem rolagem horizontal

### Requirement: Cada tela abre no topo
Trocar de aba ou abrir outra tela por um link do site SHALL mostrar a tela nova a partir do topo. Trocar o mês, o filtro ou a lista dentro da mesma aba MUST NOT mover a página para o topo.

#### Scenario: Trocar de aba
- **WHEN** a pessoa rola Transações até o meio e abre a Análise
- **THEN** a Análise aparece a partir do topo

#### Scenario: Abrir o Perfil
- **WHEN** a pessoa rola a Visão geral e abre o Perfil pelo menu da conta
- **THEN** o Perfil aparece a partir do topo

#### Scenario: Trocar o mês
- **WHEN** a pessoa está no meio da Visão geral e escolhe outro mês
- **THEN** a página não volta para o topo

### Requirement: Folha única nas telas logadas
Nas telas com o menu do site, o conteúdo SHALL ficar direto sobre uma folha de uma cor só, na cor de superfície do modo claro ou do escuro. O azul da marca SHALL ficar no cabeçalho, na faixa do mês e no rodapé. Os blocos MUST NOT ter sombra nem cantos arredondados em volta, e SHALL ser separados por espaço ou por uma linha fina. Cada bloco SHALL ter o título no mesmo formato, com descrição opcional e ações à direita, sem ícone decorativo ao lado e sem linha em maiúsculas em cima.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa abre a Visão geral
- **THEN** os totais, a barra da receita, o calendário e os gastos aparecem na mesma folha, sem cards

#### Scenario: Modo escuro
- **WHEN** a pessoa liga o modo escuro
- **THEN** a folha fica azul-escura, e todo texto tem contraste de pelo menos 4,5:1

#### Scenario: Duas colunas
- **WHEN** a pessoa abre a Visão geral numa janela de 1440px
- **THEN** uma linha vertical separa o calendário da coluna dos gastos

#### Scenario: Caixas com função
- **WHEN** a pessoa abre a fatura, o carnê das parceladas ou uma janela de cadastro
- **THEN** o cupom, as parcelas e a janela continuam em caixas próprias

### Requirement: Faixas azuis de ponta a ponta
O resumo da Análise, o título da Fatura do mês e os proventos SHALL ficar numa faixa da largura da janela, com texto claro e sem cantos arredondados. As faixas MUST NOT criar rolagem horizontal.

#### Scenario: Abrir a Análise
- **WHEN** a pessoa abre a Análise
- **THEN** o gasto médio e o gráfico aparecem numa faixa azul que continua a do topo

#### Scenario: Celular estreito
- **WHEN** a pessoa abre Investimentos numa tela de 320px
- **THEN** a faixa dos proventos vai de uma borda à outra, sem rolagem horizontal

### Requirement: Listas em linhas
As listas de Transações, Todo mês, compras parceladas e Gerenciar cartões SHALL mostrar cada item numa linha, separada da seguinte por uma linha fina, sem caixa em volta. A compra parcelada escolhida SHALL ter um fundo leve. As seções do Perfil SHALL ser uma lista simples, com a seção aberta destacada por um fundo leve.

#### Scenario: Transações no computador
- **WHEN** a pessoa abre Transações numa janela de 1440px
- **THEN** cada transação ocupa uma linha, com Editar, Copiar e Excluir à direita

#### Scenario: Seção aberta no Perfil
- **WHEN** a pessoa abre "Senha" no Perfil
- **THEN** só "Senha" tem o fundo de destaque

#### Scenario: Gerenciar cartões
- **WHEN** a pessoa abre "Gerenciar cartões" com dois cartões
- **THEN** uma linha fina separa os dois, sem caixa em volta

### Requirement: Lista vazia, carregando e páginas iguais
Uma lista vazia SHALL mostrar, sem caixa em volta, uma frase em destaque e, quando ajudar, outra com o próximo passo. Enquanto os dados não chegam, SHALL aparecer "Carregando...", com o espaço do conteúdo reservado. Listas longas SHALL usar o mesmo rodapé, com o que está na tela, a quantidade por página, "Anterior" e "Próxima". O rodapé MUST NOT aparecer quando tudo cabe em 10 itens, a menor página.

#### Scenario: Conta sem cartões e sem metas
- **WHEN** a pessoa sem cartões e sem metas abre "Gerenciar cartões" e a Visão geral
- **THEN** as duas mensagens têm o mesmo formato, sem caixa

#### Scenario: Muitos cartões
- **WHEN** a conta tem 12 cartões
- **THEN** "Gerenciar cartões" mostra 10 e o mesmo rodapé de Transações

#### Scenario: Poucos itens
- **WHEN** a lista tem 6 transações
- **THEN** o rodapé com as páginas não aparece
