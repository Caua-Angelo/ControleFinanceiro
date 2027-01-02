# resumo-calendario-abas Specification

## Purpose

Organizar o Resumo financeiro em abas (Visão geral, Evolução, Transações e Cartões), com calendário de lançamentos do mês, faixa de totais, coluna lateral (mini evolução, gastos por categoria e metas), caixinha com os dados do mês clicado nos gráficos e setas para trocar rapidamente o mês, funcionando bem no computador e no celular.

## Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>", "Análise" e "Investimentos", no cabeçalho ou, no celular, no menu de baixo. A partir de 640px, as abas MUST usar `role="tablist"`/`tab`/`tabpanel` e trocar com as setas esquerda/direita (e Home/End). A aba ativa MUST ficar na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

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
- **THEN** "Geral", "Transações", "Cartões", "Análise" e "Invest." aparecem no menu de baixo, na mesma linha, sem cortar nenhum nome

### Requirement: Faixa de totais
A Visão geral SHALL começar com a conta do mês: Receitas, menos Despesas, menos Investimentos e o Saldo, com os mesmos valores do Resumo. O Saldo SHALL ser o maior número. A partir de 768px, os quatro SHALL ficar numa linha; abaixo disso, um embaixo do outro, com uma linha antes do Saldo. Com filtro de tipo, o Saldo SHALL aparecer como "–" e os outros valores sem sinal, porque a conta ficaria incompleta. Saldo negativo SHALL aparecer em vermelho.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** aparecem R$ 6.200,00, − R$ 2.900,00, − R$ 500,00 e o Saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a legenda da barra da receita mostra 47% gasto

#### Scenario: Só as receitas
- **WHEN** a pessoa filtra por Receitas
- **THEN** o Saldo mostra "–", e nenhum valor tem sinal de menos

#### Scenario: Mais vendas do que compras
- **WHEN** as vendas de ativos do mês passam das compras em R$ 300,00
- **THEN** Investimentos mostra "+ R$ 300,00 resgatado"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** os quatro valores aparecem como "R$ ••••"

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

### Requirement: Calendário em lista no celular
Em telas abaixo de 768px o calendário SHALL virar uma lista por dia que mostra só os dias com lançamento, cada um com todos os seus lançamentos.

#### Scenario: Celular
- **WHEN** o usuário abre a Visão geral numa tela de 390px
- **THEN** aparece a lista por dia, sem a grade de 7 colunas, e a coluna lateral fica abaixo dela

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

### Requirement: Tela única de transações
A aba "Transações" do Resumo SHALL reunir a lista e a gestão das transações: a lista do mês do Período, já com o filtro de tipo da barra ("Todos os meses" mostra todos), o campo de busca e o filtro de categoria, o seletor Todas / À vista / Parceladas, a paginação, e as ações de editar, excluir, ver e pagar parcelas e excluir compra parcelada. O botão "+ Nova transação" SHALL abrir o cadastro de transação ou compra parcelada num modal. No celular, ele SHALL ser o "+" do menu de baixo.

#### Scenario: Lista segue o Período
- **WHEN** o Período é novembro de 2026 e o usuário abre a aba Transações, sem busca
- **THEN** a lista mostra só as transações de novembro de 2026, e as compras parceladas com parcela nesse mês

#### Scenario: Todos os meses
- **WHEN** o usuário escolhe "Todos os meses" no Período
- **THEN** a lista mostra as transações de todos os meses

#### Scenario: Cadastrar pela aba
- **WHEN** o usuário clica em "+ Nova transação", preenche e salva
- **THEN** o modal fecha e a nova transação aparece na lista e nos totais do Resumo

#### Scenario: Editar e excluir pela aba
- **WHEN** o usuário clica em Editar ou Excluir numa transação da lista
- **THEN** a transação é editada ou excluída sem sair da aba

#### Scenario: Busca em todos os meses
- **WHEN** o usuário digita uma busca, com novembro de 2026 no Período
- **THEN** a lista mostra o que foi achado em todos os meses, como descrito em `busca-transacoes`

### Requirement: Endereço antigo de transações
O endereço `/transacao` SHALL redirecionar para `/?aba=transacoes`, e o link "Ver compras parceladas →" da aba Cartões SHALL abrir `/?aba=transacoes&lista=parceladas`, com o seletor em "Parceladas".

#### Scenario: Link antigo
- **WHEN** o usuário abre `/transacao`
- **THEN** o Resumo abre com a aba "Transações" selecionada

#### Scenario: Parceladas pela fatura
- **WHEN** o usuário clica em "Ver compras parceladas →" na aba Cartões
- **THEN** a aba "Transações" abre com o seletor em "Parceladas"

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

### Requirement: Período livre no gráfico expandido
O modal do gráfico expandido SHALL ter os campos "De" e "Até" (mês e ano) e os atalhos 3m, 6m, 12m, 24m e "Tudo". "De" MUST NOT ficar depois de "Até". "Até" segue a regra do Período: mês futuro só com lançamento. Não há limite para o passado. O período do modal MUST NOT mudar o da linha "Gastos por mês". Com muitos meses, o gráfico SHALL rolar na horizontal, aberto nos mais recentes.

#### Scenario: Ver de três anos atrás
- **WHEN** hoje é dezembro de 2026 e o usuário escolhe De "Janeiro de 2024" e Até "Dezembro de 2026" no modal
- **THEN** o gráfico mostra os 36 meses de janeiro de 2024 a dezembro de 2026, com os valores de cada mês, e abre rolado nos meses mais recentes

#### Scenario: De depois de Até
- **WHEN** o Até é "Junho de 2026" e o usuário tenta escolher De "Agosto de 2026"
- **THEN** agosto de 2026 fica desabilitado no seletor De, e o período não muda

#### Scenario: Atalhos
- **WHEN** hoje é dezembro de 2026 e o usuário toca em 24m
- **AND** há parcela em março de 2027 e nenhum lançamento depois
- **THEN** De vira "Janeiro de 2025" e Até vira "Março de 2027", o último mês com lançamento entre dezembro e os 4 meses seguintes

#### Scenario: Tudo
- **WHEN** o primeiro lançamento é de março de 2023 e o usuário toca em "Tudo"
- **THEN** De vira "Março de 2023" e Até vira o último mês com lançamento

#### Scenario: Mini card não muda
- **WHEN** a linha está em 6 meses, o usuário escolhe 24m no modal e depois fecha
- **THEN** a linha continua em 6 meses

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar na faixa do mês o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. No celular, ele SHALL ser o "+" do menu de baixo. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados.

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
- **THEN** o cadastro abre pelo "+" do menu de baixo, e não há outro botão "+ Nova transação" na tela

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" continua na faixa do mês e, no celular, o "+" continua no menu de baixo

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

### Requirement: Fechar o modal de edição
O modal de editar transação ou compra parcelada SHALL ter um botão X no canto superior direito e fechar também com Esc e com clique fora, sem salvar. Com algo alterado, SHALL perguntar antes de descartar. Enquanto a edição está sendo salva, nenhum deles pode fechar o modal.

#### Scenario: Fechar pelo X ou por Esc
- **WHEN** o modal de edição está aberto, com um campo alterado, e a pessoa clica no X ou aperta Esc
- **THEN** o site pergunta se pode descartar e, com "Descartar", o modal fecha e a transação continua como estava

#### Scenario: Fechar durante o salvamento
- **WHEN** a pessoa clicou em "Salvar" e a API ainda não respondeu
- **THEN** o X fica desabilitado e o Esc não fecha o modal

### Requirement: Mensagem única na aba Transações vazia
A aba Transações SHALL mostrar uma única mensagem quando não há nada para listar, e nenhuma mensagem de lista vazia quando há transação ou compra parcelada na lista.

#### Scenario: Mês sem lançamentos
- **WHEN** a pessoa abre a aba Transações num mês sem nenhum lançamento
- **THEN** aparece só "Nenhuma transação encontrada", com a sugestão de ajustar os filtros ou cadastrar

#### Scenario: Mês só com compra parcelada
- **WHEN** o mês não tem transação comum, mas tem parcela de uma compra
- **THEN** a compra aparece na lista e nenhuma mensagem de lista vazia é mostrada

### Requirement: Lista de recorrentes na aba Transações
O seletor da aba Transações SHALL ter a opção "Todo mês", guardada em `?lista=recorrentes`. Ela SHALL mostrar todas as recorrências da conta, sem depender do Período, com descrição, valor, tipo, dia, próxima data e situação (ativa, pausada ou encerrada), e as ações Editar, Pausar ou Retomar, e Excluir. Os valores seguem o olhinho.

#### Scenario: Abrir a lista
- **WHEN** a pessoa toca em "Todo mês"
- **THEN** aparecem as recorrências, com as ativas primeiro, ordenadas pela próxima data

#### Scenario: Nenhuma recorrência
- **WHEN** a conta não tem recorrência
- **THEN** a lista explica como criar uma pelo "+ Nova transação"

#### Scenario: Excluir pede confirmação
- **WHEN** a pessoa toca em "Excluir"
- **THEN** o app avisa que as transações já lançadas ficam e pede confirmação

### Requirement: Etiqueta nas transações recorrentes
Na lista de transações, as criadas por uma recorrência SHALL mostrar a etiqueta "Todo mês".

#### Scenario: Transação criada pelo app
- **WHEN** a pessoa vê a transação do aluguel recorrente na lista
- **THEN** a etiqueta "Todo mês" aparece ao lado da descrição

### Requirement: Card Metas na Visão geral
A aba "Visão geral" SHALL mostrar o card "Metas" na coluna lateral, abaixo de "Gastos por categoria". Ele MUST NOT mudar com o seletor de mês nem com o filtro de tipo, e SHALL ser atualizado quando os lançamentos mudam. Se algum lançamento não carregar, o card MUST NOT mostrar valores calculados. Sem nenhuma meta, SHALL explicar para que serve e oferecer criar a primeira.

#### Scenario: Trocar o mês
- **WHEN** a pessoa troca o Período para outro mês
- **THEN** o card "Metas" continua igual

#### Scenario: Conta sem metas
- **WHEN** a conta não tem metas
- **THEN** o card mostra uma explicação curta e o botão "Nova meta"

#### Scenario: Lançamentos incompletos
- **WHEN** as compras parceladas não carregam
- **THEN** o card avisa que não conseguiu calcular as metas

### Requirement: Quanto sobrou no mês
Os dados do mês, na dica e na caixinha do gráfico expandido, SHALL mostrar "Sobrou no mês" junto do "Quanto da receita foi gasto", com o valor de receitas menos despesas menos investimentos. O "Quanto da receita foi gasto" MUST continuar considerando só despesas e receitas. Valor negativo SHALL aparecer em vermelho e sem sinal, com o texto "Faltou no mês".

#### Scenario: Mês com sobra
- **WHEN** o mês tem R$ 6.200,00 de receitas, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** a dica do gráfico expandido mostra "Quanto da receita foi gasto" 47% e "Sobrou no mês" R$ 2.800,00

#### Scenario: Mês em que faltou dinheiro
- **WHEN** despesas e investimentos somam R$ 200,00 a mais que as receitas
- **THEN** aparece "Faltou no mês" com R$ 200,00 em vermelho

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** "Sobrou no mês" mostra "R$ ••••", sem a cor vermelha

### Requirement: Feriados no calendário
O calendário da Visão geral SHALL marcar os feriados bancários nacionais com o nome na cor de aviso. Todos os dias, inclusive fins de semana e feriados, SHALL ter o mesmo fundo. Na lista do celular, o nome do feriado SHALL aparecer nos dias listados, e um feriado sem lançamento nem pagamento MUST NOT criar um dia na lista.

#### Scenario: Feriado na grade
- **WHEN** o mês escolhido é outubro de 2026
- **THEN** o dia 12 mostra "N. Sra. Aparecida", e o leitor de tela também anuncia o feriado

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

### Requirement: Card Gastos por categoria
O card "Gastos por categoria" SHALL mostrar as categorias com despesa no Período, da maior para a menor, cada uma com o nome, o valor, a % do total de despesas e uma barra de 12px sobre um trilho visível. A soma das categorias MUST ser igual ao total de Despesas sem filtro de tipo. O filtro de tipo MUST NOT mudar o card.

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

### Requirement: Gastos de uma categoria em modal
Cada categoria do card "Gastos por categoria" SHALL ser um botão que abre um modal com os gastos dela no Período, do maior para o menor. O modal SHALL mostrar o total, a quantidade e a % da categoria e, em cada gasto, a descrição, a data e o valor. A soma dos gastos MUST ser igual ao valor da categoria no card.

#### Scenario: Abrir uma categoria
- **WHEN** "Mercado" tem uma feira de R$ 620,00 e uma padaria de R$ 30,00 no mês, e a pessoa clica em "Mercado"
- **THEN** abre o modal "Mercado" com o total de R$ 650,00, a feira primeiro e a padaria depois, cada uma com a data e o valor

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** o modal mostra as descrições e as datas, sem os valores nem a %

### Requirement: Cartão e parcela nos gastos da categoria
No modal de gastos da categoria, compra no cartão SHALL mostrar a data da compra e o cartão, e parcela SHALL mostrar o número dela, o vencimento e o cartão.

#### Scenario: Parcela
- **WHEN** a categoria tem a segunda de três parcelas de um sofá, que vence em 17/12/2026
- **THEN** o gasto mostra "Sofá", "Parcela 2 de 3", o vencimento e o valor da parcela

#### Scenario: Compra no cartão do mês anterior
- **WHEN** uma compra de 29/11 no Nubank caiu na fatura de dezembro
- **THEN** ela aparece em dezembro com a data 29/11 e o nome do cartão

### Requirement: Fechar o modal de gastos da categoria
O modal de gastos da categoria MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo à categoria ao fechar.

#### Scenario: Fechar
- **WHEN** a pessoa clica no X, clica fora ou aperta Esc
- **THEN** o modal fecha e o foco volta para a categoria clicada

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
Com um limite para o total de gastos, o card "Para onde foi a receita" SHALL marcar esse limite em cima da barra da receita, sem cortá-la, e dizer quanto resta ou quanto passou. Quando o limite é em % e a conta usa a receita do mês anterior, a frase SHALL dizer de qual mês é a receita. O card SHALL ter o link "Definir limites" ao lado do título, que abre a janela "Limites de gasto". Com filtro de tipo ou em "Todos os meses", o limite MUST NOT aparecer.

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

#### Scenario: Receita do mês anterior
- **WHEN** em janeiro o limite é 30% e a conta usa a receita de dezembro
- **THEN** a frase diz "30% da receita de dez"

### Requirement: Cards da coluna lateral
Ao lado do card "Para onde foi a receita" e do calendário (abaixo no celular), ocupando cerca de 30% da largura no computador, a Visão geral SHALL mostrar, nesta ordem: "Gastos por mês", "Gastos por categoria" e "Metas". A Visão geral MUST NOT ter o card "Evolução" nem cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Gastos por mês", "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

### Requirement: Contagem de lançamentos na aba Transações
O topo da lista de transações SHALL dizer quantas transações e quantas compras parceladas a lista tem, com os mesmos números do rodapé de cada uma. Um grupo vazio MUST NOT ser citado. Enquanto os dados não chegam, o topo SHALL dizer "Carregando...". No celular, a contagem SHALL ficar numa linha própria, para não empurrar os botões.

#### Scenario: Transações e parceladas
- **WHEN** a lista tem 15 transações e 3 compras parceladas
- **THEN** o topo mostra "15 transações e 3 parceladas"

#### Scenario: Só um item
- **WHEN** a busca acha uma transação e nenhuma parcelada
- **THEN** o topo mostra "1 transação"

#### Scenario: Lista vazia
- **WHEN** nada é encontrado
- **THEN** o topo mostra "Nenhuma transação"

#### Scenario: Abrir a aba no celular
- **WHEN** a pessoa abre a aba Transações numa tela de 390px e os dados chegam
- **THEN** "Carregando..." vira a contagem e os botões ficam no mesmo lugar

### Requirement: Card de totais sem pulo ao carregar
Enquanto os dados carregam, a Visão geral SHALL guardar o lugar da barra da receita e da linha dos gastos. Os botões que dependem dos dados SHALL aparecer desligados até poderem ser usados.

#### Scenario: Abrir a Visão geral no celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px e os dados ainda não chegaram
- **THEN** aparecem blocos claros no lugar da barra e da linha dos gastos, e "Definir limites" desligado
- **AND** quando os dados chegam, os cards ficam praticamente no mesmo lugar

### Requirement: Transação resumida no celular
No celular, cada transação da lista SHALL mostrar a descrição e o valor na mesma linha, e a data, a categoria, o tipo e o cartão na linha de baixo, com Editar e Excluir em seguida.

#### Scenario: Ver a lista no celular
- **WHEN** a pessoa abre a aba Transações numa tela de 390px
- **THEN** a transação "Supermercado" mostra o valor ao lado do nome e, embaixo, "20/12/2026 · Alimentação · Despesa · Nubank"

#### Scenario: Transação sem cartão
- **WHEN** a transação não foi paga com cartão
- **THEN** a linha de baixo mostra só a data, a categoria e o tipo

### Requirement: Extrato da fatura inteiro no celular
No celular, a lista de compras da fatura SHALL aparecer inteira, sem rolagem dentro do card.

#### Scenario: Fatura com seis compras
- **WHEN** a pessoa abre a aba Cartões numa tela de 390px e a fatura tem seis compras
- **THEN** as seis aparecem ao rolar a página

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

### Requirement: Fatura de dia que já passou no calendário
O leitor de tela SHALL anunciar a fatura como "para pagar" só no dia de hoje e nos próximos. Nos dias que já passaram, ele SHALL anunciar apenas a quantidade de faturas.

#### Scenario: Fatura de ontem
- **WHEN** hoje é 11/12/2026 e há uma fatura no dia 10/12
- **THEN** o dia 10 é anunciado com "1 fatura", sem "para pagar"

### Requirement: Transação prevista no calendário
Na lista do dia escolhido, na janela com tudo de um dia e na lista por dia do celular, o dia depois de hoje que tem transação SHALL mostrar a etiqueta "Previsto" uma vez, ao lado da data. As transações dessas listas e a grade do mês MUST NOT mostrar a etiqueta.

#### Scenario: Dia futuro escolhido
- **WHEN** hoje é 27/12/2026 e a pessoa clica no dia 30, que tem as despesas "Presente" e "Mercado"
- **THEN** a etiqueta "Previsto" aparece uma vez, ao lado de "Transações de 30 de dezembro"

#### Scenario: Dia futuro só com fatura
- **WHEN** um dia depois de hoje tem só o pagamento de uma fatura
- **THEN** ele não mostra a etiqueta

#### Scenario: Celular
- **WHEN** a pessoa vê a lista por dia numa tela de 360px com uma transação futura
- **THEN** a etiqueta aparece ao lado da data, sem causar rolagem horizontal

### Requirement: Voltar entre as abas
Trocar de aba no Resumo SHALL criar um passo no histórico do navegador, e o botão Voltar SHALL abrir a aba anterior.

#### Scenario: Voltar de Cartões
- **WHEN** a pessoa vai da Visão geral para Cartões e aperta Voltar
- **THEN** a Visão geral aparece, com o mesmo mês

### Requirement: Ordem e tamanho das listas
A aba Transações SHALL ordenar as transações e as compras parceladas pelas mais recentes, e SHALL oferecer também mais antigas, maior valor e menor valor. Cada lista SHALL mostrar 10 itens por página, com opção de 25 ou 50. As duas escolhas SHALL ficar guardadas no navegador, e trocá-las SHALL voltar para a primeira página.

#### Scenario: Maior valor
- **WHEN** a pessoa escolhe "Maior valor"
- **THEN** a transação mais cara do período aparece primeiro

#### Scenario: Mais itens
- **WHEN** a lista tem 30 transações e a pessoa escolhe 25 por página
- **THEN** aparecem 25, e a segunda página tem 5

### Requirement: Categoria e títulos na lista
Cada transação da lista SHALL mostrar a categoria. No computador, a lista SHALL ter o título de cada coluna.

#### Scenario: Lista no computador
- **WHEN** a pessoa abre a aba Transações no computador
- **THEN** aparecem os títulos das colunas, e "Supermercado" mostra "Alimentação" embaixo do nome

### Requirement: Filtro de categoria nas parceladas
O filtro de categoria da aba Transações SHALL valer também para as compras parceladas.

#### Scenario: Filtrar uma categoria
- **WHEN** há uma compra parcelada de Lazer e outra de Casa, e a pessoa filtra por Lazer
- **THEN** só a compra de Lazer aparece

### Requirement: Criar e editar pelo calendário
O dia escolhido no calendário SHALL ter o botão "+ Nova transação neste dia", que abre o cadastro com essa data. Clicar num lançamento do dia SHALL abrir a mesma janela de edição da aba Transações, também na lista do celular. Depois de salvar, a pessoa MUST continuar na Visão geral.

#### Scenario: Criar no dia 10
- **WHEN** a pessoa escolhe o dia 10 e clica em "+ Nova transação neste dia"
- **THEN** o cadastro abre com o dia 10 na data

#### Scenario: Editar pelo dia
- **WHEN** a pessoa clica em "Supermercado" na lista do dia, muda o valor e salva
- **THEN** o calendário e os totais mostram o valor novo

#### Scenario: Fatura
- **WHEN** o dia tem uma fatura para pagar
- **THEN** a linha da fatura não abre edição

### Requirement: Botão de período
A Análise, os Investimentos, a linha "Gastos por mês" e o gráfico "Fatura total por mês" SHALL ter um botão com o período atual, como "jun/26 a nov/26". Ele SHALL abrir um painel com "De", "Até" e os atalhos 3m, 6m, 12m, 24m e "Tudo". "De" MUST NOT ficar depois de "Até". Cada lugar SHALL ter o próprio período. O painel SHALL fechar com Esc, devolvendo o foco ao botão, e com clique fora.

#### Scenario: Escolher um intervalo
- **WHEN** a pessoa abre o painel e escolhe De "Janeiro de 2025"
- **THEN** o gráfico muda na hora, o painel continua aberto e o botão mostra "jan/25" no começo

#### Scenario: Períodos separados
- **WHEN** a pessoa escolhe 24m na Análise e abre os Investimentos
- **THEN** os Investimentos continuam no período deles

#### Scenario: Celular
- **WHEN** a pessoa abre o painel numa tela de 360px
- **THEN** ele cabe inteiro na tela, sem rolagem horizontal

### Requirement: Limites em Gastos por categoria
Cada categoria com limite SHALL mostrar no card "Gastos por categoria" um risco na barra, na posição do limite em relação ao total de despesas do mês, e o texto com o limite e quanto resta ou quanto passou. Acima do limite, a barra e o texto SHALL ficar vermelhos; acima de 80% até 100%, o que resta SHALL aparecer na cor de aviso. Limite maior que o total de despesas do mês MUST NOT ter risco, e o texto continua.

#### Scenario: Dentro do limite
- **WHEN** o gasto do mês em "Lazer" é R$ 120,00 de um limite de R$ 300,00, e as despesas do mês somam R$ 1.000,00
- **THEN** o risco fica em 30% do trilho, a barra não fica vermelha e o texto diz "Restam R$ 180,00"

#### Scenario: Passou do limite
- **WHEN** o gasto é R$ 860,00 de um limite de R$ 800,00, e as despesas do mês somam R$ 2.000,00
- **THEN** a barra fica vermelha, o risco fica em 40% do trilho e o texto diz "Passou R$ 60,00"

#### Scenario: Limite em % sem receita
- **WHEN** o limite é em % e não há receita para usar
- **THEN** a categoria mostra a % e a explicação, sem o risco

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card não mostra limites

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** o risco, o valor do limite e quanto resta ou passou não aparecem

#### Scenario: Limite maior que os gastos do mês
- **WHEN** o limite de "Lazer" é R$ 300,00 e as despesas do mês somam R$ 200,00
- **THEN** a barra aparece sem o risco, e o texto continua dizendo o limite e quanto resta

### Requirement: Categorias com limite sempre alcançáveis
Categoria que passou do limite SHALL aparecer mesmo fora das 5 maiores. Categoria com limite e sem gasto SHALL ficar no fim da lista. Se os limites não carregarem, o card MUST avisar e continuar mostrando os gastos.

#### Scenario: Passou fora das 5 maiores
- **WHEN** a sexta maior categoria passou do limite
- **THEN** ela aparece sem clicar em "Ver mais"

#### Scenario: Limite sem gasto
- **WHEN** "Roupas e acessórios" tem limite de R$ 150,00 e nenhum gasto no mês
- **THEN** ela aparece no fim da lista com "Restam R$ 150,00", sem abrir a janela de gastos

#### Scenario: Limites não carregaram
- **WHEN** a busca dos limites falha
- **THEN** o card mostra os gastos e avisa que não foi possível carregar os limites

### Requirement: Ícone nos gastos por categoria
Cada categoria do card "Gastos por categoria" SHALL mostrar à esquerda o ícone dela, com o mesmo desenho das outras telas. O ícone MUST NOT ser lido pelo leitor de tela, porque o nome da categoria já está escrito ao lado. Categoria sem desenho próprio SHALL mostrar os três pontinhos.

#### Scenario: Categoria com desenho
- **WHEN** o mês tem gasto em "Mercado"
- **THEN** a linha de "Mercado" mostra o carrinho, o mesmo da aba "Análise" e do extrato do cartão

#### Scenario: Categorias de "Ver mais"
- **WHEN** a pessoa clica em "Ver mais 4 categorias"
- **THEN** as categorias que aparecem também têm o ícone

#### Scenario: Categoria sem desenho
- **WHEN** a categoria não tem desenho próprio
- **THEN** a linha mostra os três pontinhos, com o nome, o valor e a %

### Requirement: Ícone na janela de gastos da categoria
A janela de gastos da categoria SHALL mostrar o ícone da categoria ao lado do título, com o mesmo desenho do card, tanto na Visão geral quanto na aba "Análise".

#### Scenario: Abrir uma categoria
- **WHEN** a pessoa clica em "Mercado" no card "Gastos por categoria"
- **THEN** a janela mostra o carrinho ao lado do título "Mercado"

### Requirement: Fatura paga no calendário
A fatura toda paga SHALL aparecer no calendário com "Paga", no mesmo dia de pagamento de antes, e o leitor de tela MUST NOT anunciá-la como "para pagar". Uma fatura paga em parte SHALL mostrar o que falta.

#### Scenario: Paga antes do dia
- **WHEN** hoje é 28/12/2026 e a fatura do dia 11/01/2027 já foi paga
- **THEN** ela aparece em 11/01 com "Paga"

### Requirement: Faixa do mês sempre à vista
Na Visão geral e em Transações, o seletor de mês e o filtro de tipo SHALL ficar numa faixa no começo do conteúdo, fora do cabeçalho. A Análise e os Investimentos SHALL mostrar nela o botão de período. Ao rolar a página, a faixa SHALL parar no topo, logo abaixo do cabeçalho quando ele também está preso, com um fundo de ponta a ponta, e MUST NOT mudar de altura ao escolher um filtro. No celular, o ⋯ da Visão geral SHALL ficar na linha do mês.

#### Scenario: Rolar no computador
- **WHEN** a pessoa rola a Visão geral numa janela de 1440px
- **THEN** o mês, o filtro de tipo, "+ Nova transação" e o ⋯ continuam à vista, abaixo do cabeçalho

#### Scenario: Rolar no celular
- **WHEN** a pessoa rola a Visão geral numa tela de 360px
- **THEN** continuam à vista o mês, o ⋯, o filtro de tipo e o menu de baixo, sem rolagem horizontal da página

### Requirement: Mais ações da Visão geral
Ao lado do "+ Nova transação" ou, no celular, na linha do mês, a Visão geral SHALL ter o botão "Mais ações" (⋯), que abre uma lista com "Baixar Excel ou PDF" e "Imposto de renda". A lista SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. Antes de os dados chegarem, "Baixar Excel ou PDF" SHALL aparecer desligado.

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
O card "Gastos por mês" SHALL ser o primeiro da coluna lateral, com uma linha no roxo da marca e o botão de período, que aceita qualquer intervalo e abre nos últimos 6 meses mais o próximo. O próximo mês SHALL entrar só quando já tiver lançamento. Os atalhos SHALL terminar no mesmo mês que o período de abertura. Quando o período terminar no mês atual ou depois e o mês escolhido for ainda mais à frente, a linha SHALL ir até o escolhido. O valor de cada mês SHALL aparecer em cima da linha, sem centavos, seguindo o olhinho, com o mês escolhido em destaque. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Valores à vista
- **WHEN** dezembro está escolhido, em 6 meses, e novembro teve R$ 2.273,25 de gastos
- **THEN** a linha mostra o valor de cada mês, com 2.273 em cima de novembro e dezembro em destaque

#### Scenario: Próximo mês
- **WHEN** hoje é dezembro de 2026, há parcela em janeiro de 2027 e a pessoa abre a Visão geral
- **THEN** a linha vai de julho de 2026 a janeiro de 2027 e dezembro continua em destaque

#### Scenario: Próximo mês sem lançamento
- **WHEN** hoje é dezembro de 2026 e não há lançamento em janeiro de 2027
- **THEN** a linha vai de julho a dezembro de 2026

#### Scenario: Doze meses no celular
- **WHEN** a pessoa escolhe 12m num celular de 360px
- **THEN** o nome de todos os meses aparece e nenhum valor encosta em outro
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

### Requirement: Barra justa por categoria
Em "Gastos por categoria", com ou sem limites, cada barra SHALL ocupar do trilho a mesma parte que a categoria tem no total de despesas, sem arredondar. A soma das barras de todas as categorias MUST dar 100%.
#### Scenario: Barra do tamanho da parte
- **WHEN** "Moradia" é 20% das despesas do mês e há limites definidos
- **THEN** a barra de "Moradia" ocupa 20% do trilho, mesmo sendo o maior gasto

#### Scenario: Soma das barras
- **WHEN** a pessoa abre "Ver mais" e vê todas as categorias
- **THEN** as barras somadas ocupam 100% de um trilho

### Requirement: Título do calendário sem frase de apoio
O card do calendário SHALL ter só o título "Calendário de transações" e o "i", sem frase acima dele.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa vê o calendário no computador ou no celular
- **THEN** "Seu mês, dia a dia" não aparece

### Requirement: Filtros recolhidos em Transações no celular
Abaixo de 640px, a aba Transações SHALL mostrar o campo "Buscar" e, ao lado, o botão "Filtros". A categoria, a ordem e "Limpar busca e categoria" SHALL aparecer só depois de tocar nele. Com uma categoria escolhida, o botão SHALL mostrar "Filtros (1)", mesmo recolhido. As opções Todas, À vista, Parceladas e Todo mês SHALL caber numa linha. A partir de 640px, os filtros SHALL continuar sempre abertos.

#### Scenario: Abrir Transações no celular
- **WHEN** a pessoa abre Transações numa tela de 390px por 844px, com transações no mês
- **THEN** a primeira transação aparece sem rolar a página

#### Scenario: Abrir os filtros
- **WHEN** a pessoa toca em "Filtros"
- **THEN** aparecem a categoria, a ordem e "Limpar busca e categoria", e o leitor de tela anuncia que o botão está aberto

#### Scenario: Categoria escolhida
- **WHEN** a pessoa escolhe "Mercado" e recolhe os filtros
- **THEN** a lista continua só com "Mercado", e o botão mostra "Filtros (1)"

#### Scenario: Computador
- **WHEN** a pessoa abre Transações numa janela de 1366px
- **THEN** a busca, a categoria e a ordem aparecem como antes, sem o botão "Filtros"

### Requirement: Período guardado no endereço
O período de cada lugar que tem o botão de período SHALL ficar no endereço da página e continuar escolhido depois de atualizá-la. Abrir o site sem período no endereço SHALL mostrar o padrão de cada lugar. Um período inválido no endereço MUST ser ignorado, e escolher um MUST NOT criar um passo no botão Voltar.

#### Scenario: Atualizar a página
- **WHEN** a pessoa escolhe 12m na Análise e atualiza a página
- **THEN** a Análise continua nos mesmos 12 meses

#### Scenario: Período inválido
- **WHEN** o endereço traz um período com o começo depois do fim
- **THEN** aparece o período padrão
