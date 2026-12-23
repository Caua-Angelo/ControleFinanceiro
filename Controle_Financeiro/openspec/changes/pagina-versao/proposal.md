# Proposal

## Why

Uma mudança mesclada na main ainda depende da Vercel (site) e do Render (API) para chegar em produção. Hoje é preciso abrir os dois painéis para saber. Entre os PRs 63 e 75, a API ficou sem publicar e ninguém percebeu.

## What Changes

- Página `/versao`, que compara a última mudança da main com o que está no ar no site e na API.
- Rota `GET /api/versao`, que responde só à conta do dono.
- Página "Página não encontrada" para endereços que não existem.

## Capabilities

### New Capabilities

- `pagina-versao`: mostra ao dono se a última mudança já está em produção.

### Modified Capabilities

Nenhuma.

## Impact

- **API**: `VersaoController` e a variável nova `Admin__Email` no Render. Sem migration.
- **Site**: `VersaoPage`, `NaoEncontradaPage`, `VersaoService` e o arquivo `/versao.json`, gerado no build.
