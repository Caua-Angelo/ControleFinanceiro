## ADDED Requirements

### Requirement: Devolução de uma despesa
O cadastro e a edição de uma despesa SHALL ter a caixa "Dinheiro devolvido (estorno ou reembolso)". Marcada, a despesa é uma devolução: o valor é digitado positivo e SHALL diminuir os gastos da categoria escolhida no mês em que o dinheiro voltou, pelas mesmas regras de mês e de fatura das compras. A API MUST aceitar a marca só em despesa de categoria de despesa e MUST recusá-la em compra parcelada e em recorrência. Com a caixa marcada, o formulário MUST NOT oferecer parcelamento nem "Repetir todo mês".

#### Scenario: Reembolso do plano de saúde
- **WHEN** em dezembro a pessoa gastou R$ 300,00 em "Saúde" e lança uma devolução de R$ 200,00 em "Saúde" com data de dezembro
- **THEN** "Saúde" mostra R$ 100,00 em dezembro e o total de Despesas diminui R$ 200,00

#### Scenario: Devolução em receita
- **WHEN** a API recebe a marca de devolução numa Receita
- **THEN** ela responde 400 e nada é gravado

### Requirement: Registrar devolução pela lista
Cada despesa da lista de transações e do calendário SHALL ter a ação "Registrar devolução", que abre o formulário de nova transação com a caixa de devolução marcada, a descrição, a categoria, o cartão e o valor da despesa, e a data de hoje.

#### Scenario: Devolução parcial
- **WHEN** a pessoa usa "Registrar devolução" numa compra de R$ 150,00 e muda o valor para R$ 50,00
- **THEN** a devolução é gravada com R$ 50,00, na mesma categoria e no mesmo cartão da compra

### Requirement: Totais sem menção à devolução
O card de Despesas, as categorias, os limites, a Análise e os gráficos SHALL mostrar só o valor já descontado das devoluções, MUST NOT mostrar texto, linha ou etiqueta sobre devolução e MUST NOT mostrar a devolução como item. Uma categoria com zero ou menos no mês MUST NOT aparecer nas listas de gastos nem na rosca. Um total abaixo de zero SHALL aparecer como R$ 0,00, e os gráficos SHALL desenhar zero.

#### Scenario: Compra com estorno
- **WHEN** em janeiro a pessoa gastou R$ 3.640,00 e recebeu R$ 459,90 em devoluções
- **THEN** o card de Despesas mostra R$ 3.180,10, sem nenhum texto sobre o valor devolvido

#### Scenario: Só devolução no mês
- **WHEN** em janeiro a única despesa de "Viagens" é uma devolução de R$ 120,00
- **THEN** "Viagens" não aparece em Gastos por categoria nem na rosca

### Requirement: Devolução no calendário e na lista
A devolução SHALL aparecer como lançamento só na lista de transações, no calendário, no extrato da fatura do cartão e em "Despesas dedutíveis" do Imposto de Renda, para a pessoa ver a compra e o estorno. Ela SHALL aparecer em verde, com o sinal "+" e a etiqueta "Devolução", na lista de transações, na grade do calendário, na lista do dia e na lista do celular, também com os valores escondidos.

#### Scenario: Estorno no cartão
- **WHEN** há um estorno de R$ 60,00 no cartão Nubank em 12/01
- **THEN** o dia 12 mostra "+R$ 60,00" em verde com a etiqueta "Devolução"

### Requirement: Reembolsos já lançados
As receitas já lançadas na categoria "Reembolsos" MUST continuar contando como hoje até a pessoa editar. Na edição, a pessoa SHALL poder trocar o tipo para Despesa, marcar a devolução e escolher a categoria do gasto. Ao escolher a categoria "Reembolsos" numa receita, o formulário SHALL avisar que o dinheiro de volta de uma compra lançada deve ser lançado como devolução, sem impedir o cadastro.

#### Scenario: Reembolso antigo
- **WHEN** há uma receita "Reembolso consulta" de R$ 200,00 em "Reembolsos" lançada antes da mudança
- **THEN** ela continua em Receitas, e as Despesas não mudam

#### Scenario: Converter um reembolso antigo
- **WHEN** a pessoa edita essa receita, troca para Despesa, marca a devolução e escolhe "Saúde"
- **THEN** Receitas diminuem R$ 200,00 e "Saúde" diminui R$ 200,00 no mesmo mês
