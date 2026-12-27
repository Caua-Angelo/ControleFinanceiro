# Transações com data futura

## Why

Desde 20/12/2026 a API recusa transação com data futura. Assim, não dá para anotar um gasto ou uma receita avulsa que já se sabe que vem, como o IPVA de janeiro.

## What Changes

- Receita, despesa e investimento passam a aceitar data futura, ao criar e ao editar, até 5 anos à frente. O limite pega erro de digitação, como 2206.
- A transação futura mostra a etiqueta "Previsto" até o dia chegar. No próprio dia a etiqueta some sozinha.
- A etiqueta aparece na aba "Transações", na lista por dia do calendário e no extrato da aba "Cartões".
- A transação futura já conta nos totais do mês dela, em "Todos os meses", nos limites, na previsão das metas e no resumo do imposto de renda.

Fora desta mudança: separar "saldo de hoje" de "saldo previsto", marcar parcelas e compras parceladas, mudar os arquivos exportados e avisar quando o dia chegar. Compra parcelada e importação de extrato continuam sem aceitar data futura.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `lancamentos`: aceita data futura e mostra "Previsto" na lista.
- `resumo-calendario-abas`: mostra "Previsto" na lista por dia do calendário.
- `fatura-cartao`: mostra "Previsto" na compra futura do extrato.
- `importar-extrato`: a API também recusa linha com data futura, e não só a tela.

## Impact

- **API**: `Transacao.cs` e a importação em `TransacaoService.cs`.
- **Site**: `GestaoTransacoes.tsx`, `CalendarioMes.tsx`, `CardFatura.tsx` e uma etiqueta comum às três telas.
- **README**: a regra que diz que a data não pode ser futura.
- **Banco e pacotes**: nenhuma mudança. Não há script para rodar.
