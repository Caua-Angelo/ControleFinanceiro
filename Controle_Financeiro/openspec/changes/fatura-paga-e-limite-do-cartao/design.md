# Design

## Decisions

1. **Tabela `PagamentoFatura`:** conta, cartão, mês da fatura, valor e data. "Paguei a fatura" e "paguei uma parte antes" são o mesmo registro, com valores diferentes.
2. **Falta pagar = total da fatura − parcelas marcadas como pagas no carnê − pagamentos registrados,** nunca abaixo de zero. "Paga" é quando esse valor chega a zero, e não uma marca gravada. Assim, uma compra nova reabre a conta sozinha.
3. **O site não aceita pagar mais do que falta.** Crédito de uma fatura para outra ficou fora. Se uma compra for excluída depois, a sobra aparece no texto da fatura e não passa para o mês seguinte.
4. **Parcela em fatura paga aparece como paga,** sem mudar o registro da parcela. Excluir o pagamento desfaz a marca. O bloqueio de edição da compra continua olhando só as parcelas marcadas no carnê.
5. **Compra com data futura e repetição que ainda não entrou não ocupam limite,** porque ainda não aconteceram.
6. **O cálculo fica no site,** junto do que já soma as faturas, para os dois números nunca discordarem. A API guarda e confere: valor maior que zero, data até hoje, mês válido e cartão da própria conta.
7. **Excluir um cartão apaga os pagamentos dele.** Só dá para excluir cartão sem compras, como hoje. Excluir a conta também apaga os pagamentos.

## Risks / Trade-offs

- **O valor pode diferir do app do banco** → juros, anuidade e compras não lançadas não entram. A barra diz "pelas compras lançadas aqui".
- **Fatura vencida e não paga de verdade** → deixa de ocupar limite depois do dia de pagar. O extrato continua mostrando quanto falta.
