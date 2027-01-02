# fatura-cartao Specification

## Purpose

Definir o que entra na fatura de cada mês e como as parcelas já pagas aparecem.

## Requirements

### Requirement: Fatura com o valor cheio
A fatura do mês SHALL somar as compras no cartão daquela fatura e todas as parcelas que vencem no mês, pagas ou não, e descontar as devoluções no cartão daquela fatura, pela mesma regra de fechamento das compras. O mesmo valor MUST aparecer na aba "Cartões", no total por cartão, no gráfico por mês, no calendário e no lembrete por e-mail.

#### Scenario: Marcar uma parcela como paga
- **WHEN** a fatura de dezembro é de R$ 500,00 e a pessoa marca como paga uma parcela de R$ 100,00 desse mês
- **THEN** a fatura de dezembro continua em R$ 500,00 em todos os lugares

#### Scenario: Mês todo pago
- **WHEN** todas as parcelas de um mês antigo estão pagas
- **THEN** a fatura e a coluna do gráfico desse mês mostram o valor cheio

#### Scenario: Estorno na fatura
- **WHEN** a fatura de janeiro tem R$ 800,00 em compras e um estorno de R$ 120,00 que caiu antes do fechamento
- **THEN** a fatura de janeiro é de R$ 680,00 em todos os lugares, e o extrato mostra o estorno como linha negativa

### Requirement: Parcelas pagas identificadas
No extrato do cartão, a parcela paga SHALL mostrar a etiqueta "Paga", e numa fatura toda paga todas as compras a mostram. Abaixo do total da fatura, o app SHALL mostrar quanto dele está em parcelas já pagas, só quando houver alguma. O valor segue o olhinho.

#### Scenario: Parte paga
- **WHEN** a fatura é de R$ 500,00 e R$ 100,00 são de parcelas pagas
- **THEN** o app mostra o total de R$ 500,00 e o texto "R$ 100,00 em parcelas já pagas"

#### Scenario: Nada pago
- **WHEN** nenhuma parcela do mês está paga
- **THEN** o texto das parcelas pagas não aparece

### Requirement: Dia de pagamento em dia útil
O app SHALL calcular o dia de pagamento de cada fatura: o dia de vencimento do cartão no mês da fatura ou, se ele não for dia útil, o próximo dia útil. Não são dias úteis os sábados, os domingos e os feriados bancários nacionais: 1º de janeiro, segunda e terça de Carnaval, Sexta-feira Santa, 21 de abril, 1º de maio, Corpus Christi, 7 de setembro, 12 de outubro, 2, 15 e 20 de novembro (este desde 2024) e 25 de dezembro. O ajuste MUST NOT mudar o mês nem o total de nenhuma fatura.

#### Scenario: Fim de semana seguido de feriado
- **WHEN** o cartão vence no dia 10 e a fatura é de outubro de 2026, em que o dia 10 é sábado e o dia 12 é feriado
- **THEN** o dia de pagamento é terça-feira, 13/10/2026

#### Scenario: Vencimento em dia útil
- **WHEN** o cartão vence no dia 10 e a fatura é de dezembro de 2026, em que o dia 10 é quinta-feira
- **THEN** o dia de pagamento é 10/12/2026

#### Scenario: Pagamento no mês seguinte
- **WHEN** o cartão vence no dia 31 e a fatura é de janeiro de 2027, em que o dia 31 é domingo
- **THEN** o dia de pagamento é 01/02/2027, e a fatura continua sendo a de janeiro, com o mesmo total

#### Scenario: Feriado local
- **WHEN** o vencimento cai em 24/06/2027, quinta-feira, feriado só em alguns estados e cidades
- **THEN** o dia de pagamento continua 24/06/2027

### Requirement: Dia de pagamento na Fatura do mês
O extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão: "Pagar até" com a data, inclusive no próprio dia, e "O prazo para pagar foi até" com a data depois que ele passar. Quando o dia de pagamento for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo. Isso vale enquanto faltar algo a pagar. O extrato MUST NOT afirmar que a fatura está atrasada.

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

### Requirement: Extrato em forma de cupom
O extrato do cartão SHALL parecer um cupom de papel: o nome do cartão e o dia de pagar no topo, uma compra por linha com data e valor, e o total no pé. Com muitas compras no computador, a lista SHALL rolar dentro do cupom e o total SHALL continuar à vista.

#### Scenario: Fatura com seis compras
- **WHEN** a pessoa abre no computador uma fatura com seis compras
- **THEN** as seis aparecem no cupom sem rolar a lista, e o pé mostra "Total · 6 compras" com o valor

#### Scenario: Fatura longa
- **WHEN** a fatura tem quarenta compras
- **THEN** a lista rola dentro do cupom, também pelo teclado, e o total continua visível

### Requirement: Dica do gráfico de fatura por mês
Passar o mouse num mês do gráfico "Total das faturas por mês" SHALL mostrar o mês e o valor da fatura e MUST NOT marcar a coluna inteira com um retângulo.

#### Scenario: Mouse em janeiro
- **WHEN** a pessoa passa o mouse em janeiro
- **THEN** aparece a dica com a fatura de janeiro, sem retângulo em volta da coluna

### Requirement: Ícone da categoria em cada compra
No extrato do cartão, cada compra SHALL mostrar à esquerda o ícone da categoria dela, com o mesmo desenho da aba "Análise". O nome da categoria SHALL aparecer ao parar o mouse no ícone e SHALL ser lido pelo leitor de tela. Sem a categoria carregada, o ícone SHALL ser o de três pontinhos.

#### Scenario: Compra à vista
- **WHEN** a fatura tem uma compra à vista da categoria "Mercado"
- **THEN** a linha dela mostra o carrinho, com o nome "Mercado"

#### Scenario: Parcela
- **WHEN** a fatura tem uma parcela de uma compra da categoria "Casa e eletrônicos"
- **THEN** a linha dela mostra o ícone de "Casa e eletrônicos"

#### Scenario: Categorias não carregadas
- **WHEN** a lista de categorias não carregou
- **THEN** a compra aparece com os três pontinhos, e a descrição e o valor continuam visíveis

### Requirement: Compra prevista no extrato
No extrato do cartão, a compra à vista com data depois de hoje SHALL mostrar a etiqueta "Previsto" e SHALL contar no total da fatura dela. Parcela MUST NOT mostrar a etiqueta.

#### Scenario: Compra à vista futura
- **WHEN** hoje é 27/12/2026 e há uma compra à vista no cartão em 05/01/2027
- **THEN** ela aparece no extrato da fatura dela com "Previsto" e entra no total

#### Scenario: Parcela que ainda vai vencer
- **WHEN** a fatura tem uma parcela com vencimento futuro
- **THEN** a parcela aparece como hoje, sem a etiqueta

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

### Requirement: Registrar o pagamento da fatura
O extrato de cada cartão SHALL ter o botão "Paguei a fatura" enquanto faltar algo a pagar, também antes do fechamento e em faturas de meses futuros. A janela SHALL vir com o valor que falta e a data de hoje, e os dois podem ser mudados. O valor MUST ser maior que zero e não passar do que falta, e a data MUST NOT ser futura. O pagamento MUST NOT virar transação nem mudar os totais do mês.

#### Scenario: Pagar tudo antes do vencimento
- **WHEN** hoje é 28/12/2026, a fatura de janeiro soma R$ 1.500,00 e a pessoa confirma "Paguei a fatura"
- **THEN** o extrato mostra "Paga em 28/12/2026", e as despesas de dezembro e de janeiro continuam iguais

#### Scenario: Pagar uma parte
- **WHEN** a pessoa registra R$ 500,00 dessa fatura
- **THEN** o extrato mostra R$ 500,00 pagos e R$ 1.000,00 que faltam

#### Scenario: Compra depois do pagamento
- **WHEN** a fatura já paga recebe uma compra de R$ 80,00
- **THEN** ela deixa de aparecer como paga e mostra que faltam R$ 80,00

#### Scenario: Valor maior que o que falta
- **WHEN** faltam R$ 1.000,00 e a pessoa informa R$ 1.200,00
- **THEN** o campo mostra o erro e nada é gravado

### Requirement: Fatura paga no extrato
Com tudo pago, o extrato SHALL mostrar "Paga em" e a data do último pagamento no lugar do prazo. Se tudo foi pago pelas parcelas do carnê, que não guardam a data, SHALL mostrar só "Paga".

#### Scenario: Paga antes do prazo
- **WHEN** a fatura foi toda paga em 05/12/2026 e hoje é 11/12/2026
- **THEN** aparece "Paga em 05/12/2026", sem "Pagar até" nem "O prazo para pagar foi até"

### Requirement: Pagamentos registrados
O extrato SHALL listar os pagamentos daquela fatura, com data e valor, e permitir excluir cada um com a janela de confirmação.

#### Scenario: Pagamento errado
- **WHEN** a pessoa exclui o único pagamento de uma fatura paga
- **THEN** a fatura volta a mostrar o valor inteiro como falta pagar

### Requirement: Crédito na fatura
Quando as devoluções de uma fatura passarem das compras e parcelas dela, a fatura SHALL mostrar R$ 0,00 a pagar e "Crédito de R$ X para a próxima fatura". Esse crédito SHALL entrar como a linha "Crédito da fatura anterior" na fatura seguinte do mesmo cartão e passar adiante até acabar.

#### Scenario: Estorno maior que a fatura
- **WHEN** a fatura de fevereiro tem R$ 50,00 em compras e um estorno de R$ 200,00
- **THEN** fevereiro mostra R$ 0,00 a pagar e crédito de R$ 150,00
- **AND** a fatura de março, com R$ 400,00 em compras, fica em R$ 250,00
