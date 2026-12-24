# fatura-cartao Specification

## Purpose

Definir o que entra na fatura de cada mês e como as parcelas já pagas aparecem.

## Requirements

### Requirement: Fatura com o valor cheio
A fatura do mês SHALL somar as compras no cartão daquela fatura e todas as parcelas que vencem no mês, pagas ou não. O mesmo valor MUST aparecer na aba "Cartões", no total por cartão, no gráfico por mês e na fatura da Visão geral.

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
