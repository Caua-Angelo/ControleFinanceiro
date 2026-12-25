# Proposal

## Why

O orçamento só aceita limite em reais e por categoria. O Cauã quer decidir em proporção: gastar no máximo uma % da receita no total, ou uma % com uma categoria.

## What Changes

- Um limite para o total de gastos do mês, em % da receita ou em reais.
- O limite de cada categoria também pode ser em % da receita. Os limites em reais que já existem continuam iguais.
- O card de totais marca o limite do total na barra da receita e diz quanto resta ou quanto passou.
- O card Orçamento mostra o valor em reais que a % representa no mês.
- A mesma janela "Definir limites" abre pelos dois cards.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `orcamento-categoria`: limite em % e limite do total de gastos.
- `resumo-calendario-abas`: o limite do total aparece no card de totais.
- `ocultar-valores`: o que some do limite com o olhinho fechado.

## Impact

- **Back-End**: `Orcamento` (domínio, DTO, serviço e configuração) e uma migration.
- **Banco**: script para rodar no Supabase **antes** do merge. Ele só acrescenta, e a API atual continua funcionando depois dele.
- **Front-End**: `CardOrcamento`, a janela de limites, `FaixaTotais`, `Utils/orcamento.ts` e `Pages/index.tsx`.
- **Pacotes**: nenhum.
