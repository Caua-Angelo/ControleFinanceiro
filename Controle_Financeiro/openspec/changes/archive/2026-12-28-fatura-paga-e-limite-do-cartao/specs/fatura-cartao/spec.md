## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Parcelas pagas identificadas
No extrato do cartão, a parcela paga SHALL mostrar a etiqueta "Paga", e numa fatura toda paga todas as compras a mostram. Abaixo do total da fatura, o app SHALL mostrar quanto dele está em parcelas já pagas, só quando houver alguma. O valor segue o olhinho.

#### Scenario: Parte paga
- **WHEN** a fatura é de R$ 500,00 e R$ 100,00 são de parcelas pagas
- **THEN** o app mostra o total de R$ 500,00 e o texto "R$ 100,00 em parcelas já pagas"

#### Scenario: Nada pago
- **WHEN** nenhuma parcela do mês está paga
- **THEN** o texto das parcelas pagas não aparece
