# resumo-calendario-abas Specification

## Purpose

Organizar o Resumo financeiro em abas (Visão geral, Evolução, Transações e Cartões), com calendário de lançamentos do mês, faixa de totais, coluna lateral (mini evolução, fatura e últimas transações), caixinha com os dados do mês clicado nos gráficos e setas para trocar rapidamente o mês, funcionando bem no computador e no celular.

## Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Evolução", "Transações" e "Cartões · R$ <total da fatura do Mês da fatura>", com o seletor de mês, o filtro de tipo e "Limpar" à direita. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido, a aba ativa SHALL ser "Visão geral".

#### Scenario: Trocar de aba pelo teclado
- **WHEN** o foco está na aba "Visão geral" e o usuário aperta a seta para a direita
- **THEN** a aba "Evolução" fica selecionada, recebe o foco e mostra o gráfico Evolução financeira

#### Scenario: Abrir direto numa aba
- **WHEN** o usuário abre `/?aba=cartoes`
- **THEN** a aba "Cartões" está selecionada e a Fatura do mês aparece

#### Scenario: Total da fatura na aba
- **WHEN** a fatura do mês escolhido soma R$ 1.210,15
- **THEN** a aba mostra "Cartões · R$ 1.210"

### Requirement: Faixa de totais
A aba "Visão geral" SHALL mostrar Receitas, Despesas com o percentual da receita gasto, Investimentos e Saldo final (em bloco escuro), com os mesmos valores do Resumo, e a quantidade de lançamentos do mês. Sem receita, o percentual MUST NOT aparecer. No celular os quatro totais SHALL ficar numa grade 2x2.

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** aparece "Despesas · 47%"

### Requirement: Calendário de lançamentos
A aba "Visão geral" SHALL mostrar o calendário do mês escolhido com semanas começando no domingo e dias de outros meses vazios. Cada dia SHALL mostrar os lançamentos daquele dia como etiquetas coloridas (entrada verde, saída vermelha, investimento azul, compra no cartão roxa), com no máximo 2 etiquetas e "+N" para o resto. O dia de hoje MUST ficar marcado.

#### Scenario: Novembro de 2026
- **WHEN** o mês escolhido é novembro de 2026
- **THEN** a primeira semana começa no dia 1 no domingo e o mês tem 30 dias

#### Scenario: Mais de duas etiquetas
- **WHEN** um dia tem 4 lançamentos
- **THEN** aparecem 2 etiquetas e "+2"

#### Scenario: Investimento no calendário
- **WHEN** um lançamento é de categoria de investimento
- **THEN** a etiqueta é azul e é tratada como Investimento, não como Saída

### Requirement: Filtro e dia selecionado no calendário
Chips "Todos", "Entradas", "Saídas", "Investimentos" e "Cartão" SHALL filtrar o calendário. Clicar num dia SHALL destacá-lo e mostrar a lista completa daquele dia.

#### Scenario: Dia selecionado
- **WHEN** o usuário clica no dia 10
- **THEN** o dia 10 fica destacado e abaixo aparece a lista de todos os lançamentos do dia 10

#### Scenario: Filtro Cartão
- **WHEN** o usuário escolhe o chip "Cartão"
- **THEN** só as compras no cartão aparecem no calendário

### Requirement: Calendário em lista no celular
Em telas abaixo de 768px o calendário SHALL virar uma lista por dia que mostra só os dias com lançamento, cada um com todos os seus lançamentos.

#### Scenario: Celular
- **WHEN** o usuário abre a Visão geral numa tela de 390px
- **THEN** aparece a lista por dia, sem a grade de 7 colunas, e a coluna lateral fica abaixo dela

### Requirement: Coluna lateral da Visão geral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar: mini gráfico de evolução dos meses com seletor 3m/6m/12m (receita com a parte gasta preenchida e investimento ao lado; clicar num mês escolhe o Período), a fatura do mês (total, total por cartão, nomes das compras e link "Parceladas") e as 4 últimas transações com "Ver todas", que abre a aba Transações.

#### Scenario: Ver todas
- **WHEN** o usuário clica em "Ver todas" em Últimas transações
- **THEN** a aba "Transações" fica selecionada

### Requirement: Abas Evolução, Transações e Cartões
A aba "Evolução" SHALL mostrar o gráfico Evolução financeira na largura toda, mantendo o clique no mês. A aba "Transações" SHALL listar as transações do mês escolhido (com o filtro de tipo) e o botão "Gerenciar transações →" para `/transacao`. A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico na aba Evolução
- **THEN** abre dentro do card uma caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem ficar cortada, no celular e no computador
- **AND** ela fecha com o botão de fechar, com Esc ou clicando fora dela

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário clica, toca ou aperta Enter num mês do mini card "Evolução · 6 meses" da Visão geral
- **THEN** o Período muda para esse mês e abre dentro do mini card a caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem sair do card
- **AND** ela fecha com o botão de fechar, com Esc ou clicando fora dela

#### Scenario: Toque confortável e sem cortes no celular
- **WHEN** o usuário usa o Resumo num celular de 360px a 414px de largura
- **THEN** os botões e links pequenos têm área de toque de pelo menos 40px, o mini gráfico mostra todos os meses sem rolagem e os rótulos do eixo de valores ficam numa linha só

#### Scenario: Setas para o mês anterior e o próximo
- **WHEN** o usuário toca na seta ‹ ou › ao lado do seletor de mês (Período ou Mês da fatura)
- **THEN** o seletor vai para o mês anterior ou o próximo, virando o ano quando preciso
- **AND** a seta › fica desabilitada quando o próximo mês é futuro e sem lançamento, e as duas ficam desabilitadas em "Todos os meses"

#### Scenario: Mês futuro sem lançamento não abre a caixinha
- **WHEN** o usuário tenta escolher no gráfico um mês futuro sem lançamento
- **THEN** a caixinha não abre e o Período não muda

#### Scenario: Gerenciar cartões
- **WHEN** o usuário clica em "Gerenciar cartões →" na aba Cartões
- **THEN** a tela de cartões é aberta
