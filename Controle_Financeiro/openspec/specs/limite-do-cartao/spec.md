# limite-do-cartao Specification

## Purpose

TBD - created by archiving change fatura-paga-e-limite-do-cartao. Update Purpose after archive.

## Requirements

### Requirement: Limite no cadastro do cartão
O cadastro e a edição do cartão SHALL ter o campo opcional "Limite do cartão", em reais. Sem ele, o cartão SHALL funcionar como hoje, e a aba Cartões SHALL oferecer "Informar o limite".

#### Scenario: Cartão que já existe
- **WHEN** a pessoa não informou o limite
- **THEN** a barra do limite não aparece e a fatura continua igual

### Requirement: Usado e disponível
Para o cartão escolhido, a aba Cartões SHALL mostrar o limite, o usado e o disponível, com uma barra. O usado SHALL somar o que falta pagar das faturas cujo dia de pagar ainda não passou, com todas as parcelas futuras. Compra com data depois de hoje MUST NOT entrar. Os valores seguem o olhinho.

#### Scenario: Compra parcelada
- **WHEN** o limite é de R$ 5.000,00 e a única compra é de R$ 1.200,00 em 12 parcelas, nenhuma paga nem vencida
- **THEN** aparecem R$ 1.200,00 usados e R$ 3.800,00 disponíveis

#### Scenario: Mês antigo sem marca
- **WHEN** a fatura de outubro venceu, não foi marcada como paga e hoje é 28/12/2026
- **THEN** ela não ocupa o limite

#### Scenario: Acima do limite
- **WHEN** o usado passa do limite em R$ 300,00
- **THEN** a barra fica cheia e o texto diz que passou R$ 300,00 do limite

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** os valores e a barra não revelam quanto foi usado

### Requirement: Pagamento libera o limite
Registrar um pagamento de fatura SHALL diminuir o usado no mesmo valor, na hora. Excluir o pagamento SHALL ocupar o limite de novo. Marcar uma parcela como paga no carnê SHALL ter o mesmo efeito.

#### Scenario: Fatura paga antecipada
- **WHEN** o limite é de R$ 5.000,00, há R$ 2.000,00 usados, e a pessoa registra em 28/12 o pagamento dos R$ 1.500,00 da fatura que vence em 10/01
- **THEN** o disponível passa de R$ 3.000,00 para R$ 4.500,00

#### Scenario: Pagamento de uma parte
- **WHEN** a pessoa registra R$ 500,00 de uma fatura de R$ 1.500,00
- **THEN** o disponível aumenta R$ 500,00

#### Scenario: Pagamento excluído
- **WHEN** a pessoa exclui esse pagamento
- **THEN** o disponível volta ao que era

### Requirement: Devolução libera o limite
Uma devolução no cartão SHALL diminuir o usado no valor dela, na fatura em que caiu, e o crédito levado à próxima fatura SHALL continuar liberando o limite. Excluir a devolução SHALL ocupar o limite de novo.

#### Scenario: Estorno numa fatura aberta
- **WHEN** o limite é de R$ 5.000,00, há R$ 2.000,00 usados e entra um estorno de R$ 300,00 na fatura aberta
- **THEN** o disponível passa de R$ 3.000,00 para R$ 3.300,00
