# Pagar a fatura e acompanhar o limite do cartão

## Why

São os itens 9 e 10 dos 11 pontos que o Cauã mandou corrigir em 28/12/2026. Hoje só as parcelas podem ser marcadas como pagas, e o site não conhece o limite do cartão. Ele também pediu para registrar que pagou a fatura antecipada e ver o limite ser liberado.

## What Changes

- **"Paguei a fatura"** na aba Cartões. A janela já vem com o que falta pagar e a data de hoje.
- **Pagamento antecipado:** vale para qualquer fatura com compras, inclusive a que ainda não fechou e as dos próximos meses, e pode ser de uma parte. Dá para registrar mais de um e excluir um errado.
- **Limite liberado na hora:** cada pagamento diminui o que está usado do limite.
- **Situação da fatura:** "Paga", ou quanto já foi pago e quanto falta. Uma compra nova numa fatura já paga volta a mostrar o que falta.
- **Limite do cartão,** opcional, no cadastro. A aba Cartões mostra uma barra com o usado e o disponível.

O pagamento **não vira uma despesa**: as compras já contam nos gastos do mês, e contar de novo dobraria o valor. Os totais não mudam.

## Como o limite é calculado

Usado = todas as compras já feitas no cartão cuja fatura ainda não foi paga, com **todas as parcelas que faltam**, menos os pagamentos registrados. É assim que os bancos costumam fazer com compra parcelada.

As faturas cujo dia de pagar já passou contam como pagas **só na conta do limite**. Sem isso, os meses antigos, que ninguém marcou, ocupariam o limite todo.

## Capabilities

### New Capabilities

- `limite-do-cartao`: limite, usado e disponível.

### Modified Capabilities

- `fatura-cartao`: pagamentos da fatura.
- `compras-parceladas`: parcela de uma fatura paga.
- `resumo-calendario-abas`: fatura paga no calendário.
- `limites-uso`: quantidade de pagamentos por conta.

## Impact

- **Banco:** um script para o Cauã rodar no Supabase **antes** do merge. Ele cria a tabela de pagamentos, já protegida, e um campo opcional no cartão. Não altera nem apaga nada que existe.
- **API:** limite no cartão e rotas de pagamento.
- **Site:** aba Cartões, Gerenciar cartões, calendário, carnê e política de privacidade.
- **Pacotes:** nenhum.
- **Ordem:** depois de `janelas-e-formularios`, porque usa o campo em reais novo.
