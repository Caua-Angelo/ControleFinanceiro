## ADDED Requirements

### Requirement: Compra no cartão sem sinal no calendário
No calendário, o valor da compra no cartão SHALL aparecer sem sinal, na grade, na lista do dia e na lista do celular, também com os valores escondidos. Entrada SHALL continuar com "+", e saída e investimento com "−". Quando houver compra no cartão entre os lançamentos mostrados, o calendário SHALL explicar que ela é paga na fatura. Os totais do mês MUST NOT mudar por causa disso.

#### Scenario: Compra e fatura no mesmo mês
- **WHEN** o mês tem uma compra de R$ 350 no cartão e a fatura desse cartão
- **THEN** a compra aparece como "350", sem sinal, e a fatura aparece no dia de pagamento
- **AND** aparece "Compras no cartão aparecem sem sinal porque são pagas na fatura."

#### Scenario: Valores escondidos
- **WHEN** o olhinho está escondendo os valores
- **THEN** a compra no cartão mostra "••••", sem sinal

#### Scenario: Sem compra no cartão à mostra
- **WHEN** o mês não tem compra no cartão ou o filtro escolhido é "Saídas"
- **THEN** a explicação não aparece

### Requirement: Fatura de dia que já passou no calendário
O leitor de tela SHALL anunciar a fatura como "para pagar" só no dia de hoje e nos próximos. Nos dias que já passaram, ele SHALL anunciar apenas a quantidade de faturas.

#### Scenario: Fatura de ontem
- **WHEN** hoje é 11/12/2026 e há uma fatura no dia 10/12
- **THEN** o dia 10 é anunciado com "1 fatura", sem "para pagar"
