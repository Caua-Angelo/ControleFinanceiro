# lembrete-de-vencimento Specification

## Purpose

TBD - created by archiving change lembrete-de-vencimento. Update Purpose after archive.

## Requirements

### Requirement: Lembrete 3 dias antes
O site SHALL enviar um e-mail 3 dias antes do dia de pagamento, já ajustado para dia útil, de cada fatura com algo a pagar. Ele SHALL trazer o cartão, a data e o que falta, dizer que o valor vem das compras lançadas e ter um botão para a aba Cartões. Se o envio não foi possível no dia, SHALL sair depois, até o dia de pagar. Cada fatura SHALL gerar no máximo um lembrete.

#### Scenario: Fatura em aberto
- **WHEN** a fatura do Nubank se paga em 11/01/2027 e faltam R$ 1.500,00
- **THEN** em 08/01/2027 a pessoa recebe um e-mail com o Nubank, 11/01 e R$ 1.500,00

#### Scenario: Paga antecipada
- **WHEN** a fatura foi toda paga antes de 08/01/2027
- **THEN** nenhum lembrete é enviado

#### Scenario: Dois cartões no mesmo dia
- **WHEN** as faturas de dois cartões se pagam no mesmo dia
- **THEN** a pessoa recebe um só e-mail, com as duas

#### Scenario: Compra depois do lembrete
- **WHEN** o lembrete já saiu e entra outra compra na mesma fatura
- **THEN** nenhum outro e-mail é enviado para ela

### Requirement: Só para quem quer
O lembrete SHALL começar ligado e ir só para contas com e-mail confirmado. O e-mail SHALL ter um link para desligá-lo sem login, que pede uma confirmação na página e MUST NOT dar acesso a mais nada da conta.

#### Scenario: Desligar pelo e-mail
- **WHEN** a pessoa abre o link e clica em "Desligar"
- **THEN** ela não recebe mais lembretes, e a opção aparece desligada no Perfil

#### Scenario: Link alterado
- **WHEN** alguém muda o código do link
- **THEN** a página diz que o link não vale e nada muda

### Requirement: Mesmo valor do site
O valor e a data do lembrete MUST ser iguais aos da aba Cartões no momento do envio, com as devoluções e o crédito da fatura anterior.

#### Scenario: Compra depois do fechamento
- **WHEN** o cartão fecha no dia 3 e há uma compra no dia 5
- **THEN** ela conta na fatura do mês seguinte, no e-mail e no site

#### Scenario: Fatura com estorno
- **WHEN** a fatura tem R$ 800,00 em compras e um estorno de R$ 120,00
- **THEN** o e-mail mostra R$ 680,00 a pagar, como o site

#### Scenario: Fatura só com crédito
- **WHEN** as devoluções de uma fatura passam das compras
- **THEN** nenhum lembrete é enviado para essa fatura

### Requirement: Teto diário de lembretes
A API SHALL enviar por dia no máximo a quantidade de lembretes configurada, 100 sem configuração. O que passar do teto SHALL ficar para o dia seguinte e MUST NOT impedir os outros e-mails do site.

#### Scenario: Teto atingido
- **WHEN** o teto do dia foi atingido e alguém pede para recuperar a senha
- **THEN** o e-mail de recuperação é enviado normalmente

### Requirement: Conta bloqueada sem lembrete
O lembrete MUST NOT ser enviado a uma conta bloqueada.

#### Scenario: Fatura de conta bloqueada
- **WHEN** faltam 3 dias para pagar a fatura de uma conta bloqueada
- **THEN** nenhum e-mail sai

### Requirement: Horário do lembrete
A API SHALL conferir os lembretes de hora em hora, das 8h às 20h de Brasília, e MUST NOT enviar fora desse horário.

#### Scenario: API ligada de madrugada
- **WHEN** a API volta ao ar às 3h
- **THEN** os lembretes do dia saem só a partir das 8h
