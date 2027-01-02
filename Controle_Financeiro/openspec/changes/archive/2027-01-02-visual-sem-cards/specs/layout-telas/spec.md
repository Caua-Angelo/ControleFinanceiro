## ADDED Requirements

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
A lista de Transações SHALL mostrar cada transação numa linha, separada da seguinte por uma linha fina, sem caixa em volta. As seções do Perfil SHALL ser uma lista simples, com a seção aberta destacada por um fundo leve.

#### Scenario: Transações no computador
- **WHEN** a pessoa abre Transações numa janela de 1440px
- **THEN** cada transação ocupa uma linha, com Editar, Copiar e Excluir à direita

#### Scenario: Seção aberta no Perfil
- **WHEN** a pessoa abre "Senha" no Perfil
- **THEN** só "Senha" tem o fundo de destaque

## REMOVED Requirements

### Requirement: Mesmo card de seção nas telas logadas
**Reason**: os cards iguais com sombra deixam de existir.
**Migration**: vale "Folha única nas telas logadas".
