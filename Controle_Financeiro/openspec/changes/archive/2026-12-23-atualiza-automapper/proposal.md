# Proposal

> Registrada depois do merge do PR 81, em 23/12/2026.

## Why

Dois PRs do Dependabot estavam parados: AutoMapper 17 (64) e MediatR 15 (65). O MediatR estava instalado, mas nenhum código o usava.

## What Changes

- O AutoMapper sobe da 16.3 para a 17.0.
- O MediatR sai do projeto.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `atualizacao-dependencias`: o MediatR não pode voltar sem uso.

## Impact

- **API**: arquivos `.csproj`. O comportamento não muda.
- **Licença**: o AutoMapper continua com licença comercial, gratuita para este projeto, e pede uma chave. Esta mudança não trata disso.
