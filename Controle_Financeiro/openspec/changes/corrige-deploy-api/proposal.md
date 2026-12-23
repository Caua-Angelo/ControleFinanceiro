# Proposal

## Why

Desde o PR 63 (22/12), nenhuma publicação da API no Render funciona, e a versão no ar continua sendo a do PR 54. O FluentAssertions 8.12.1 roda um passo próprio no build que falha fora de um repositório git, como dentro do Docker. O CI não mostra a falha porque esse passo é pulado em servidores de CI.

## What Changes

- O FluentAssertions, que é só de testes, sai dos cinco projetos de produção.
- O CI passa a montar a imagem da API com o mesmo Dockerfile do Render.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `atualizacao-dependencias`: a imagem da API entra na conferência antes do merge.

## Impact

- **Build**: arquivos `.csproj` e `.github/workflows/backend.yml`. O comportamento da API não muda.
