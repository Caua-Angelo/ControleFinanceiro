## MODIFIED Requirements

### Requirement: Dia de pagamento na Fatura do mês
O extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão: "Pagar até" com a data, inclusive no próprio dia, e "O prazo para pagar foi até" com a data depois que ele passar. Quando o dia de pagamento for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo. O extrato MUST NOT afirmar que a fatura foi paga ou está atrasada.

#### Scenario: Data adiada
- **WHEN** a pessoa abre no extrato, antes do dia de pagamento, a fatura de outubro de 2026 de um cartão que vence no dia 10
- **THEN** aparecem "Pagar até ter, 13/10" e o aviso de que o vencimento, dia 10, cai num sábado

#### Scenario: Data sem ajuste
- **WHEN** o vencimento cai em dia útil
- **THEN** aparece só o dia de pagamento, sem aviso

#### Scenario: No dia do pagamento
- **WHEN** hoje é 10/12/2026 e a fatura é paga em 10/12/2026
- **THEN** aparece "Pagar até qui, 10/12"

#### Scenario: Prazo que já passou
- **WHEN** hoje é 11/12/2026 e a fatura era paga até 10/12/2026
- **THEN** aparece "O prazo para pagar foi até qui, 10/12", e "Pagar até" não aparece

### Requirement: Dica do gráfico de fatura por mês
Passar o mouse num mês do gráfico "Total das faturas por mês" SHALL mostrar o mês e o valor da fatura e MUST NOT marcar a coluna inteira com um retângulo.

#### Scenario: Mouse em janeiro
- **WHEN** a pessoa passa o mouse em janeiro
- **THEN** aparece a dica com a fatura de janeiro, sem retângulo em volta da coluna

### Requirement: Categorias da fatura
A aba "Cartões" SHALL mostrar, embaixo de "Seus cartões", a lista "Gastos por categoria nesta fatura" com as categorias da fatura do cartão escolhido, da maior para a menor. Cada categoria SHALL ter o ícone, o nome, o número de compras, a parte da fatura em % e o valor. Com mais de cinco categorias, as outras SHALL aparecer no botão "Ver mais". Os valores e as porcentagens seguem o olhinho. Sem compras na fatura ou sem as categorias carregadas, a lista MUST NOT aparecer.

#### Scenario: Fatura com duas categorias
- **WHEN** a fatura tem R$ 280,00 e R$ 100,00 em "Mercado" e R$ 120,00 em "Casa e eletrônicos"
- **THEN** a lista mostra primeiro "Mercado", com 2 compras, 76% e R$ 380,00, e depois "Casa e eletrônicos", com 1 compra, 24% e R$ 120,00

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** a lista mostra os nomes e o número de compras, sem os valores e sem as porcentagens

### Requirement: Acender as compras de uma categoria
Escolher uma categoria em "Gastos por categoria nesta fatura" SHALL destacar as compras dela no extrato e deixar as outras em letra mais clara, ainda legíveis. O total da fatura MUST NOT mudar. Escolher a mesma categoria de novo SHALL tirar o destaque, e trocar de cartão ou de mês também. Nenhuma categoria SHALL começar escolhida nem ser trocada sozinha. Se a primeira compra destacada estiver fora da vista, a tela SHALL rolar até ela, sem animação para quem pediu menos movimento.

#### Scenario: Escolher Mercado
- **WHEN** a pessoa toca em "Mercado"
- **THEN** as compras de mercado ficam destacadas no extrato, as outras ficam em letra mais clara e o total continua o mesmo

#### Scenario: Tirar o destaque
- **WHEN** "Mercado" está escolhida e a pessoa toca nela de novo
- **THEN** o extrato volta ao normal

#### Scenario: Trocar de mês
- **WHEN** "Mercado" está escolhida e a pessoa muda o mês da fatura
- **THEN** a fatura do outro mês aparece sem destaque

#### Scenario: Celular
- **WHEN** a pessoa toca em "Mercado" no celular
- **THEN** a tela rola até a primeira compra de mercado
- **AND** em cima das compras aparece "Mercado", com o valor da categoria e o botão "Limpar", que tira o destaque e continua à vista enquanto a lista rola

### Requirement: Período do gráfico de faturas
O gráfico "Total das faturas por mês" SHALL ter o próprio botão de período, que abre nos últimos 6 meses e nos 4 seguintes que tiverem lançamento. "Até" SHALL aceitar mês futuro só com lançamento. Trocar o período da linha "Gastos por mês" MUST NOT mudar esse gráfico. Com muitos meses, ele SHALL rolar na horizontal.

#### Scenario: Faturas de um ano atrás
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Dezembro de 2025"
- **THEN** o gráfico mostra as 12 faturas de 2025
