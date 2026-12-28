# Lembrete de vencimento da fatura por e-mail

## Why

É o item 11 dos 11 pontos que o Cauã mandou corrigir em 28/12/2026. O site mostra o dia de pagar a fatura, mas não avisa.

## What Changes

- **Um e-mail 3 dias antes do dia de pagar,** com o cartão, a data e quanto falta. Faturas de cartões diferentes que se pagam no mesmo dia vão no mesmo e-mail.
- **Fatura já paga não gera lembrete.** Se uma parte foi paga antes, o e-mail mostra só o que falta.
- **Ligado para todas as contas com e-mail confirmado.** Dá para desligar no Perfil ou por um link no próprio e-mail, sem precisar entrar.
- **O e-mail lembra que o valor vem das compras lançadas** e pode ser diferente do da fatura do banco.

Fora: notificação no celular e escolha de quantos dias antes.

## Capabilities

### New Capabilities

- `lembrete-de-vencimento`: quando e o que o site avisa por e-mail.

### Modified Capabilities

- `perfil`: ligar e desligar o lembrete.

## Impact

- **Banco:** um script para o Cauã rodar no Supabase **antes** do merge. Ele cria um campo na conta e uma tabela protegida dos lembretes enviados.
- **API:** passa a somar a fatura, com as mesmas regras do site, e a enviar os lembretes pelo Brevo, que já envia os outros e-mails.
- **Site:** Perfil, página para desligar pelo link e política de privacidade.
- **Pacotes, custo e configuração no Render:** nada novo.
- **Ordem:** depois de `fatura-paga-e-limite-do-cartao`, para saber o que já foi pago.
