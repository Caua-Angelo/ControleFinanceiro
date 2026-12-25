# Proposal

## Why

Hoje a meta só avança quando a pessoa digita cada valor que economizou. O Cauã não gosta disso: o app já conhece as receitas, as despesas e os investimentos, então pode calcular sozinho.

## What Changes

- A sobra de cada mês (receitas menos despesas menos investimentos) enche as metas em ordem: completa a primeira e passa o resto para a próxima.
- O mês atual aparece como previsão e só entra quando fecha. Um mês no vermelho desconta das metas.
- Cada meta ganha uma posição na ordem e o campo "Já guardado antes". O valor que as metas têm hoje vira esse ponto de partida.
- **BREAKING**: saem os botões "Guardar" e "Retirar" e as rotas `PATCH /api/metas/{id}/guardar` e `/retirar`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `metas-economia`: o progresso vem da sobra dos meses, e não de valores digitados.
- `resumo-calendario-abas`: o card "Metas" depende dos lançamentos e mostra a sobra usada.

## Impact

- **Back-End**: `Meta` (domínio, DTO, serviço, repositório e rotas) e uma migration.
- **Banco**: duas colunas novas em `Meta`. O script roda no Supabase **antes** do merge. Ele só acrescenta, e a API atual continua funcionando depois dele.
- **Front-End**: `CardMetas`, `Utils/metas.ts`, `Utils/historicoTotais.ts` e `Pages/index.tsx`.
- **Pacotes**: nenhum.
