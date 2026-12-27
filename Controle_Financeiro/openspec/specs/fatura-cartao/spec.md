# fatura-cartao Specification

## Purpose

Definir o que entra na fatura de cada mês e como as parcelas já pagas aparecem.

## Requirements

### Requirement: Fatura com o valor cheio
A fatura do mês SHALL somar as compras no cartão daquela fatura e todas as parcelas que vencem no mês, pagas ou não. O mesmo valor MUST aparecer na aba "Cartões", no total por cartão, no gráfico por mês e no calendário.

#### Scenario: Marcar uma parcela como paga
- **WHEN** a fatura de dezembro é de R$ 500,00 e a pessoa marca como paga uma parcela de R$ 100,00 desse mês
- **THEN** a fatura de dezembro continua em R$ 500,00 em todos os lugares

#### Scenario: Mês todo pago
- **WHEN** todas as parcelas de um mês antigo estão pagas
- **THEN** a fatura e a coluna do gráfico desse mês mostram o valor cheio

### Requirement: Parcelas pagas identificadas
No extrato do cartão, a parcela paga SHALL mostrar a etiqueta "Paga". Abaixo do total da fatura, o app SHALL mostrar quanto dele está em parcelas já pagas, só quando houver alguma. O valor segue o olhinho.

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
O extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão: "Pagar até" com a data, inclusive no próprio dia, e "O prazo foi até" com a data depois que ele passar. Quando o dia de pagamento for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo. O extrato MUST NOT afirmar que a fatura foi paga ou está atrasada.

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
- **THEN** aparece "O prazo foi até qui, 10/12", e "Pagar até" não aparece

### Requirement: Extrato em forma de cupom
O extrato do cartão SHALL parecer um cupom de papel: o nome do cartão e o dia de pagar no topo, uma compra por linha com data e valor, e o total no pé. Com muitas compras no computador, a lista SHALL rolar dentro do cupom e o total SHALL continuar à vista.

#### Scenario: Fatura com seis compras
- **WHEN** a pessoa abre no computador uma fatura com seis compras
- **THEN** as seis aparecem no cupom sem rolar a lista, e o pé mostra "Total · 6 compras" com o valor

#### Scenario: Fatura longa
- **WHEN** a fatura tem quarenta compras
- **THEN** a lista rola dentro do cupom, também pelo teclado, e o total continua visível

### Requirement: Dica do gráfico de fatura por mês
Passar o mouse num mês do gráfico "Fatura total por mês" SHALL mostrar o mês e o valor da fatura e MUST NOT marcar a coluna inteira com um retângulo.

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
