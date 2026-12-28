## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>", "Análise" e "Investimentos", com o seletor de mês, o filtro de tipo e "Limpar filtros" à direita. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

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
O card "Resumo de <mês>" da Visão geral SHALL mostrar Receitas, Despesas, Investimentos e o que sobrou, com os mesmos valores do Resumo, e a quantidade de lançamentos do mês. Receitas SHALL aparecer em azul-escuro e "Sobrou" em verde; quando for negativo, o rótulo SHALL virar "Faltou", com o valor em vermelho e sem sinal. Os quatro totais SHALL ficar juntos à esquerda, em letra menor, logo abaixo da quantidade de lançamentos e em cima da barra da receita, e no celular, dois por linha.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** o card "Resumo de dezembro" mostra os três valores e o saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a parte gasta da barra da receita mostra 47%

### Requirement: Filtro e dia selecionado no calendário
Chips "Todos", "Receitas", "Despesas", "Investimentos" e "Cartão" SHALL filtrar o calendário. Clicar num dia SHALL destacá-lo e mostrar a lista completa daquele dia.

#### Scenario: Dia selecionado
- **WHEN** o usuário clica no dia 10
- **THEN** o dia 10 fica destacado e abaixo aparece a lista de todos os lançamentos do dia 10

#### Scenario: Filtro Cartão
- **WHEN** o usuário escolhe o chip "Cartão"
- **THEN** só as compras no cartão aparecem no calendário

### Requirement: Endereço antigo de transações
O endereço `/transacao` SHALL redirecionar para `/?aba=transacoes`, e o link "Ver compras parceladas →" da aba Cartões SHALL abrir `/?aba=transacoes&lista=parceladas`, com o seletor em "Parceladas".

#### Scenario: Link antigo
- **WHEN** o usuário abre `/transacao`
- **THEN** o Resumo abre com a aba "Transações" selecionada

#### Scenario: Parceladas pela fatura
- **WHEN** o usuário clica em "Ver compras parceladas →" na aba Cartões
- **THEN** a aba "Transações" abre com o seletor em "Parceladas"

### Requirement: Gráfico de evolução expandido em modal
A linha "Gastos por mês" do card "Resumo" SHALL ter um botão de ícone com `aria-label` "Ver o gráfico maior" e área de toque de pelo menos 40px. O botão SHALL abrir um modal (`role="dialog"`, `aria-modal`) com o gráfico Evolução financeira grande, com eixo em reais e dica ao passar o mouse. O modal MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo ao botão ao fechar. No celular ele SHALL ocupar a tela toda.

#### Scenario: Abrir o gráfico expandido
- **WHEN** o usuário clica em "Ver o gráfico maior" no card "Resumo"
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

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar ao lado do título "Calendário de transações" o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados. A barra de abas e filtros MUST NOT mostrar esse botão.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais e no calendário do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e o total da aba Cartões é atualizado

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o botão fica à direita do título do calendário e não causa rolagem horizontal

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" fica no card que pede para escolher um mês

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

### Requirement: Card Orçamento na Visão geral
A Visão geral SHALL mostrar, abaixo do calendário, o card "Limites de gasto" com as categorias que têm limite, da mais perto de estourar para a mais folgada. Cada uma mostra o gasto, o limite, uma barra e quanto falta ou passou. A barra SHALL ser verde até 80%, amarela acima de 80% até 100% e vermelha acima de 100%. O filtro de tipo MUST NOT mudar o card.

#### Scenario: Dentro do limite
- **WHEN** o gasto do mês em "Lazer" é R$ 120,00 de um limite de R$ 300,00
- **THEN** a barra fica verde em 40% e o texto diz que restam R$ 180,00

#### Scenario: Passou do limite
- **WHEN** o gasto é R$ 860,00 de um limite de R$ 800,00
- **THEN** a barra fica cheia e vermelha, e o texto diz que passou R$ 60,00

#### Scenario: Nenhum limite
- **WHEN** a conta não tem limite definido
- **THEN** o card explica para que serve e oferece "Definir limites"

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card pede para escolher um mês

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** os valores, as porcentagens e o tamanho das barras não aparecem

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

### Requirement: Pagamento da fatura no calendário
O calendário SHALL mostrar a fatura de cada cartão no dia de pagamento, com o nome do cartão e o total, dentro de um contorno roxo que a diferencia das compras. Ela SHALL aparecer nos filtros "Todos" e "Cartão", antes dos lançamentos do dia, e seguir o olhinho. Ela MUST NOT entrar nos totais nem na quantidade de lançamentos. Cartão sem compra na fatura MUST NOT aparecer.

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

### Requirement: Limite do total no card de totais
Com um limite para o total de gastos, o card de totais SHALL marcar esse limite na barra da receita e dizer quanto resta ou quanto passou. O card SHALL ter o botão "Definir limites", que abre a janela "Limites de gasto". Com filtro de tipo ou em "Todos os meses", o limite MUST NOT aparecer.

#### Scenario: Dentro do limite
- **WHEN** o limite é 60% e 43% da receita foi gasta
- **THEN** a barra tem um risco em 60% e o card diz quanto ainda resta

#### Scenario: Passou do limite
- **WHEN** as despesas passam do limite do total
- **THEN** o card diz, em vermelho, quanto passou

#### Scenario: Sem barra
- **WHEN** o mês ainda não tem receita
- **THEN** o card mostra só a frase do limite, sem o risco

#### Scenario: Limite maior que a barra
- **WHEN** o limite em reais é maior que a receita e que tudo o que saiu no mês
- **THEN** o card mostra só a frase do limite, sem o risco

#### Scenario: Sem limite definido
- **WHEN** a pessoa não definiu limite para o total
- **THEN** a barra aparece sem o risco e sem a frase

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

### Requirement: Compra no cartão sem sinal no calendário
No calendário, o valor da compra no cartão SHALL aparecer sem sinal, na grade, na lista do dia e na lista do celular, também com os valores escondidos. Entrada SHALL continuar com "+", e saída e investimento com "−". Quando houver compra no cartão entre os lançamentos mostrados, o calendário SHALL explicar que ela é paga na fatura. Os totais do mês MUST NOT mudar por causa disso.

#### Scenario: Compra e fatura no mesmo mês
- **WHEN** o mês tem uma compra de R$ 350 no cartão e a fatura desse cartão
- **THEN** a compra aparece como "350", sem sinal, e a fatura aparece no dia de pagamento
- **AND** aparece "Compras no cartão aparecem sem o sinal de menos, porque o dinheiro só sai no dia de pagar a fatura."

#### Scenario: Valores escondidos
- **WHEN** o olhinho está escondendo os valores
- **THEN** a compra no cartão mostra "••••", sem sinal

#### Scenario: Sem compra no cartão à mostra
- **WHEN** o mês não tem compra no cartão ou o filtro escolhido é "Despesas"
- **THEN** a explicação não aparece
