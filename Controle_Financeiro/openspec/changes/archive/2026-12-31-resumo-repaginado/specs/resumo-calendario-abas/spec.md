## ADDED Requirements

### Requirement: Faixa do mês sempre à vista
Na Visão geral e em Transações, o seletor de mês e o filtro de tipo SHALL ficar numa faixa no começo do conteúdo, fora do cabeçalho. A Análise e os Investimentos SHALL mostrar nela o botão de período. Ao rolar a página, a faixa SHALL parar no topo, logo abaixo do cabeçalho quando ele também está preso, com um fundo de ponta a ponta, e MUST NOT mudar de altura ao escolher um filtro. No celular, o "+ Nova transação" e o ⋯ MUST NOT ficar presos.

#### Scenario: Rolar no computador
- **WHEN** a pessoa rola a Visão geral numa janela de 1440px
- **THEN** o mês, o filtro de tipo, "+ Nova transação" e o ⋯ continuam à vista, abaixo do cabeçalho

#### Scenario: Rolar no celular
- **WHEN** a pessoa rola a Visão geral numa tela de 360px
- **THEN** continuam à vista só o mês e o filtro de tipo, sem rolagem horizontal da página

### Requirement: Mais ações da Visão geral
Ao lado do "+ Nova transação", a Visão geral SHALL ter o botão "Mais ações" (⋯), que abre uma lista com "Baixar Excel ou PDF" e "Imposto de renda". A lista SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. Antes de os dados chegarem, "Baixar Excel ou PDF" SHALL aparecer desligado.

#### Scenario: Exportar
- **WHEN** a pessoa abre "Mais ações" e escolhe "Baixar Excel ou PDF"
- **THEN** a lista fecha e a janela de exportar abre

#### Scenario: Fechar com Esc
- **WHEN** a lista está aberta e a pessoa aperta Esc
- **THEN** ela fecha e o foco volta ao botão ⋯

### Requirement: Dia selecionado no calendário
Clicar num dia SHALL destacá-lo e mostrar abaixo do calendário a lista completa daquele dia. Quando o dia tem mais lançamentos do que cabem, o "+N" SHALL ser um botão que abre uma janela com tudo daquele dia. A janela SHALL fechar pelo X, por Esc e por clique fora, e clicar num lançamento dela SHALL abrir a edição.

#### Scenario: Dia selecionado
- **WHEN** o usuário clica no dia 10
- **THEN** o dia 10 fica destacado e abaixo aparece a lista de todos os lançamentos do dia 10

#### Scenario: Abrir o que não coube
- **WHEN** o dia 10 tem 4 lançamentos e a pessoa clica em "+2"
- **THEN** abre a janela "Transações de 10 de novembro" com os 4

### Requirement: Gastos por mês na coluna lateral
O card "Gastos por mês" SHALL ser o primeiro da coluna lateral, com uma linha no roxo da marca e o botão de período, que aceita qualquer intervalo e abre nos últimos 6 meses. Os atalhos SHALL terminar no mês atual. Quando o período terminar no mês atual e o mês escolhido for futuro, a linha SHALL ir até o escolhido. O valor de cada mês SHALL aparecer em cima da linha, sem centavos, seguindo o olhinho, com o mês escolhido em destaque. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Valores à vista
- **WHEN** dezembro está escolhido, em 6 meses, e novembro teve R$ 2.273,25 de gastos
- **THEN** a linha mostra os seis valores, com 2.273 em cima de novembro e dezembro em destaque

#### Scenario: Doze meses no celular
- **WHEN** a pessoa escolhe 12m num celular de 360px
- **THEN** o nome dos doze meses aparece e nenhum valor encosta em outro
- **AND** o valor que não couber some, menos o do mês escolhido

#### Scenario: Escolher o mês
- **WHEN** a pessoa clica em novembro na linha, ou aperta a seta para a esquerda em dezembro
- **THEN** o Período muda para novembro de 2026

#### Scenario: Período antigo
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Junho de 2025"
- **THEN** a linha mostra esses 6 meses, sem ir até o mês atual

#### Scenario: Muitos meses
- **WHEN** o período tem 36 meses
- **THEN** a linha mostra os 36 pontos e só os nomes de mês e valores que cabem, com o ano nos nomes

## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>", "Análise" e "Investimentos", dentro do cabeçalho e sem filtros. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

#### Scenario: Trocar de aba pelo teclado
- **WHEN** o foco está na aba "Visão geral" e o usuário aperta a seta para a direita
- **THEN** a aba "Transações" fica selecionada, recebe o foco e mostra a tela de transações do mês

#### Scenario: Abrir direto numa aba
- **WHEN** o usuário abre `/?aba=cartoes`
- **THEN** a aba "Cartões" está selecionada e a Fatura do mês aparece

#### Scenario: Total da fatura na aba
- **WHEN** a fatura do mês escolhido soma R$ 1.210,15
- **THEN** a aba mostra "Cartões · R$ 1.210"

#### Scenario: Link antigo da aba Evolução
- **WHEN** o usuário abre `/?aba=evolucao`
- **THEN** a aba "Visão geral" está selecionada e não existe aba "Evolução"

#### Scenario: Abrir a análise
- **WHEN** o usuário abre `/?aba=analise`
- **THEN** a aba "Análise" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abrir os investimentos
- **WHEN** o usuário abre `/?aba=investimentos`
- **THEN** a aba "Investimentos" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abas no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** "Geral", "Transações", "Cartões", "Análise" e "Invest." aparecem na mesma linha, sem cortar nenhum nome

### Requirement: Faixa de totais
A Visão geral SHALL começar com quatro cards: Receitas, Despesas, Investimentos e Saldo, com os mesmos valores do Resumo. Eles SHALL ficar lado a lado a partir de 1280px e dois por linha abaixo disso. Com filtro de tipo, o Saldo SHALL aparecer como "–", porque a conta ficaria incompleta. Saldo negativo SHALL aparecer em vermelho.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** os cards mostram os três valores e o Saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a legenda da barra da receita mostra 47% gasto

#### Scenario: Só as receitas
- **WHEN** a pessoa filtra por Receitas
- **THEN** o Saldo mostra "–"

### Requirement: Calendário de lançamentos
A aba "Visão geral" SHALL mostrar o calendário do mês escolhido com semanas começando no domingo e dias de outros meses vazios. As semanas SHALL ser separadas só por uma linha leve, sem caixa em volta dos dias. Cada dia SHALL mostrar os lançamentos daquele dia como etiquetas com o nome na cor do texto e só o valor na cor do tipo (entrada verde, saída vermelha, investimento azul), sem fundo colorido, com no máximo 2 etiquetas e "+N" para o resto. A compra no cartão SHALL usar o vermelho das saídas, com um ícone de cartão. Todo valor SHALL ter duas casas depois da vírgula. Depois das faturas a pagar, as etiquetas SHALL ser as dos lançamentos de maior valor, entrada ou saída. O dia de hoje MUST ficar marcado.

#### Scenario: Novembro de 2026
- **WHEN** o mês escolhido é novembro de 2026
- **THEN** a primeira semana começa no dia 1 no domingo e o mês tem 30 dias

#### Scenario: Mais de duas etiquetas
- **WHEN** um dia tem 4 lançamentos
- **THEN** aparecem 2 etiquetas e "+2"

#### Scenario: Maiores valores primeiro
- **WHEN** um dia tem um café de R$ 12, o salário de R$ 6.200 e o aluguel de R$ 1.800
- **THEN** aparecem as etiquetas do salário e do aluguel, e "+1"

#### Scenario: Investimento no calendário
- **WHEN** um lançamento é de categoria de investimento
- **THEN** o valor é azul e a etiqueta é tratada como Investimento, não como Saída

#### Scenario: Valor redondo
- **WHEN** o aluguel é de R$ 1.800
- **THEN** a etiqueta mostra "−1.800,00"

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar na faixa do mês o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais e no calendário do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e o total da aba Cartões é atualizado

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X, clica fora ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada, e o que foi digitado volta ao abri-lo de novo

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o botão fica logo abaixo do mês e do filtro de tipo e não causa rolagem horizontal

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" continua na faixa do mês

### Requirement: Filtro de investimentos
A página SHALL ter um filtro de tipo só, na faixa do mês, com "Todos", "Receitas", "Despesas" e "Investimentos" e, na Visão geral, também "Cartão". O calendário MUST NOT ter um filtro próprio. "Cartão" SHALL mostrar só as despesas pagas com cartão, nos totais e no calendário; em Transações ele vale como "Despesas". Parcelas de compras parceladas são despesas e MUST entrar nos totais e no gráfico de evolução só com "Todos", "Despesas" ou "Cartão". A fatura do mês não muda com o filtro.

#### Scenario: Filtrar investimentos
- **WHEN** o mês tem receita de R$ 5.000,00, investimento de R$ 500,00 e uma parcela de R$ 200,00, e a pessoa escolhe "Investimentos"
- **THEN** os totais mostram Receitas R$ 0,00, Despesas R$ 0,00 e Investimentos R$ 500,00
- **AND** o calendário e a aba Transações mostram só o investimento

#### Scenario: Filtrar cartão
- **WHEN** o mês tem um aluguel de R$ 1.800,00 sem cartão e uma compra de R$ 350,00 no cartão, e a pessoa escolhe "Cartão"
- **THEN** Despesas mostra R$ 350,00 e o aluguel some do calendário

#### Scenario: Gráfico com filtro de receitas
- **WHEN** a pessoa escolhe "Receitas" num mês que tem parcela
- **THEN** o gráfico de evolução mostra despesa zero nesse mês

### Requirement: Pagamento da fatura no calendário
O calendário SHALL mostrar a fatura de cada cartão no dia de pagamento, com o nome do cartão e o total, sobre um fundo roxo leve que a diferencia das compras. Ela SHALL aparecer nos filtros "Todos", "Despesas" e "Cartão", antes dos lançamentos do dia, e seguir o olhinho. Ela MUST NOT entrar nos totais nem na quantidade de lançamentos. Cartão sem compra na fatura MUST NOT aparecer.

#### Scenario: Fatura adiada
- **WHEN** o cartão Nubank vence no dia 10 e tem fatura em outubro de 2026
- **THEN** "Fatura Nubank" aparece no dia 13, e não no dia 10
- **AND** ao clicar no dia 13, a lista do dia informa que o vencimento era dia 10

#### Scenario: Fatura paga no mês seguinte
- **WHEN** a fatura de janeiro de 2027 vence no domingo, dia 31
- **THEN** ela aparece no calendário de fevereiro, no dia 1º, identificada como fatura de janeiro

#### Scenario: Totais iguais
- **WHEN** a fatura aparece no calendário
- **THEN** Despesas, Sobrou e a quantidade de lançamentos do mês continuam iguais

### Requirement: Barra da receita
O card "Para onde foi a receita" SHALL mostrar uma barra fina que divide a receita do Período entre gasto, investido e o que sobrou, cada parte do tamanho dela, sem espaço nem corte entre elas, com uma legenda embaixo que diz a % da receita de cada parte. Cada parte SHALL mostrar um balão com o nome e o valor em reais ao passar o mouse, ao tocar e ao receber o foco do teclado, um de cada vez. O balão SHALL acompanhar o mouse, fechar com Esc, ao tirar o mouse, ao sair com o foco e ao tocar fora, e MUST NOT passar das pontas da barra. O leitor de tela SHALL receber a % e o valor de cada parte. A barra MUST NOT aparecer sem receita nem com filtro de tipo; no lugar dela, o card SHALL dizer por quê.

#### Scenario: Para onde foi a receita
- **WHEN** o mês tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** a legenda da barra mostra 47% gasto, 8% investido e 45% sobrou

#### Scenario: Saídas maiores que a receita
- **WHEN** o mês tem R$ 1.000,00 de receita, R$ 1.200,00 de despesas e R$ 100,00 de investimentos
- **THEN** a barra é dividida só entre gasto (120%) e investido (10%)
- **AND** o card avisa que as saídas passaram R$ 300,00 do que entrou

#### Scenario: Sem receita
- **WHEN** o mês não tem receita
- **THEN** a barra e as porcentagens não aparecem

#### Scenario: Filtro de tipo
- **WHEN** o filtro de tipo está em "Receitas"
- **THEN** a barra não aparece

#### Scenario: Balão com o mouse
- **WHEN** sobraram R$ 2.800,00 e a pessoa passa o mouse na parte "sobrou"
- **THEN** um balão mostra "Sobrou R$ 2.800,00"
- **AND** ele some quando o mouse sai da barra

#### Scenario: Balão no celular
- **WHEN** a pessoa toca na parte "gasto" e depois na "investido"
- **THEN** aparece o balão do gasto e, no segundo toque, só o do investido
- **AND** ele some quando a pessoa toca fora da barra

#### Scenario: Balão pelo teclado
- **WHEN** a pessoa chega com o Tab a uma parte da barra
- **THEN** o balão dessa parte aparece, e Esc o fecha

### Requirement: Limite do total no card de totais
Com um limite para o total de gastos, o card "Para onde foi a receita" SHALL marcar esse limite em cima da barra da receita, sem cortá-la, e dizer quanto resta ou quanto passou. O card SHALL ter o link "Definir limites" ao lado do título, que abre a janela "Limites de gasto". Com filtro de tipo ou em "Todos os meses", o limite MUST NOT aparecer.

#### Scenario: Dentro do limite
- **WHEN** o limite é 60% e 43% da receita foi gasta
- **THEN** uma marca aponta 60% da barra e o card diz quanto ainda resta

#### Scenario: Passou do limite
- **WHEN** as despesas passam do limite do total
- **THEN** o card diz, em vermelho, quanto passou

#### Scenario: Sem barra
- **WHEN** o mês ainda não tem receita
- **THEN** o card mostra só a frase do limite, sem a marca

#### Scenario: Limite maior que a barra
- **WHEN** o limite em reais é maior que a receita e que tudo o que saiu no mês
- **THEN** o card mostra só a frase do limite, sem a marca

#### Scenario: Sem limite definido
- **WHEN** a pessoa não definiu limite para o total
- **THEN** a barra aparece sem a marca e sem a frase

### Requirement: Cards da coluna lateral
Ao lado do card "Para onde foi a receita" e do calendário (abaixo no celular), ocupando cerca de 30% da largura no computador, a Visão geral SHALL mostrar, nesta ordem: "Gastos por mês", "Gastos por categoria" e "Metas". A Visão geral MUST NOT ter o card "Evolução" nem cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Gastos por mês", "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

### Requirement: Card de totais sem pulo ao carregar
Enquanto os dados carregam, a Visão geral SHALL guardar o lugar da barra da receita e da linha dos gastos. Os botões que dependem dos dados SHALL aparecer desligados até poderem ser usados.

#### Scenario: Abrir a Visão geral no celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px e os dados ainda não chegaram
- **THEN** aparecem blocos claros no lugar da barra e da linha dos gastos, e "Definir limites" desligado
- **AND** quando os dados chegam, os cards ficam praticamente no mesmo lugar

### Requirement: Compra no cartão sem sinal no calendário
No calendário, o valor da compra no cartão SHALL aparecer sem sinal, na grade, na lista do dia e na lista do celular, também com os valores escondidos. Entrada SHALL continuar com "+", e saída e investimento com "−". Quando houver compra no cartão entre os lançamentos mostrados, o calendário SHALL explicar que ela é paga na fatura. Os totais do mês MUST NOT mudar por causa disso.

#### Scenario: Compra e fatura no mesmo mês
- **WHEN** o mês tem uma compra de R$ 350 no cartão e a fatura desse cartão
- **THEN** a compra aparece como "350,00", sem sinal, e a fatura aparece no dia de pagamento
- **AND** aparece "Compras no cartão aparecem sem o sinal de menos, porque o dinheiro só sai no dia de pagar a fatura."

#### Scenario: Valores escondidos
- **WHEN** o olhinho está escondendo os valores
- **THEN** a compra no cartão mostra "••••", sem sinal

#### Scenario: Sem compra no cartão à mostra
- **WHEN** o mês não tem compra no cartão ou o filtro escolhido é "Receitas"
- **THEN** a explicação não aparece

### Requirement: Gráfico de evolução expandido em modal
O card "Gastos por mês" SHALL ter um botão de ícone com `aria-label` "Ver o gráfico maior" e área de toque de pelo menos 40px. O botão SHALL abrir um modal (`role="dialog"`, `aria-modal`) com o gráfico Evolução financeira grande, com eixo em reais e dica ao passar o mouse. O modal MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo ao botão ao fechar. No celular ele SHALL ocupar a tela toda.

#### Scenario: Abrir o gráfico expandido
- **WHEN** o usuário clica em "Ver o gráfico maior" no card "Gastos por mês"
- **THEN** abre o modal "Evolução financeira" com o gráfico grande, o eixo de valores em reais e os mesmos meses da linha

#### Scenario: Fechar o modal
- **WHEN** o modal está aberto, sem caixinha, e o usuário aperta Esc, clica no X ou clica fora do modal
- **THEN** o modal fecha e o foco volta ao botão "Ver o gráfico maior"

#### Scenario: Foco preso no modal
- **WHEN** o modal está aberto e o usuário aperta Tab no último elemento focável
- **THEN** o foco vai para o primeiro elemento focável do modal, sem sair dele

#### Scenario: Celular
- **WHEN** o usuário abre o gráfico expandido com 12 meses numa tela de 390px
- **THEN** o modal ocupa a tela toda e o gráfico rola na horizontal, com o eixo de valores e a legenda visíveis

### Requirement: Abas Transações e Cartões
A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`. A caixinha com os dados do mês clicado SHALL aparecer no gráfico expandido.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico no modal
- **THEN** o Período muda para esse mês, o modal continua aberto e abre nele uma caixinha com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, sem ficar cortada, no celular e no computador
- **AND** a caixinha fecha com o botão de fechar, com Esc ou clicando fora dela, sem fechar o modal

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, escolhe um mês no card "Gastos por mês"
- **THEN** o Período muda para esse mês e nenhuma caixinha abre, porque os números do mês já aparecem nos cards do topo

#### Scenario: Toque confortável e sem cortes no celular
- **WHEN** o usuário usa o Resumo num celular de 360px a 414px de largura
- **THEN** os botões e links pequenos têm área de toque de pelo menos 40px, a linha dos gastos cabe no card sem rolagem e os rótulos do eixo de valores ficam numa linha só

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

### Requirement: Card Gastos por categoria
O card "Gastos por categoria" SHALL mostrar as categorias com despesa no Período, da maior para a menor, cada uma com o nome, o valor, a % do total de despesas e uma barra de 12px sobre um trilho visível. Sem limites no mês, a barra SHALL ter o tamanho dessa %; com limites, SHALL ser proporcional ao maior gasto ou limite do mês. A soma das categorias MUST ser igual ao total de Despesas sem filtro de tipo. O filtro de tipo MUST NOT mudar o card.

#### Scenario: Parte de cada categoria
- **WHEN** o mês tem R$ 750,00 de despesas em "Moradia" e R$ 250,00 em "Mercado"
- **THEN** "Moradia" aparece primeiro com 75% e "Mercado" depois com 25%

#### Scenario: Compra no cartão e parcela
- **WHEN** o mês tem uma compra no cartão que cai na fatura dele e uma parcela que vence nele
- **THEN** as duas contam na categoria de cada compra

#### Scenario: Mais de 5 categorias
- **WHEN** o mês tem gasto em 9 categorias
- **THEN** aparecem as 5 maiores e o botão "Ver mais 4 categorias", que mostra todas e vira "Mostrar menos"

#### Scenario: Menos de 1%
- **WHEN** uma categoria tem menos de 1% do total
- **THEN** aparece "<1%"

#### Scenario: Mês sem gasto
- **WHEN** o mês não tem despesa
- **THEN** o card diz que não há gastos no mês

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card soma as despesas de todos os meses

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** os valores, as porcentagens e o tamanho das barras não aparecem

## REMOVED Requirements

### Requirement: Filtro e dia selecionado no calendário
**Reason**: O tipo passa a ser filtrado num lugar só, para a página toda.
**Migration**: O filtro está em "Filtro de investimentos", e o clique no dia, em "Dia selecionado no calendário".

### Requirement: Texto da barra livre do marcador do limite
**Reason**: A barra ficou fina e as porcentagens foram para a legenda.
**Migration**: Nenhuma: o marcador não cobre mais nenhum texto.

### Requirement: Linha dos gastos no card Resumo
**Reason**: A linha saiu do card de totais.
**Migration**: Substituído por "Gastos por mês na coluna lateral".
