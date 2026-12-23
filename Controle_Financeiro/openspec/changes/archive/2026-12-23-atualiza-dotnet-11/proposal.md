# Proposal

> Registrada depois do merge do PR 82, em 23/12/2026.

## Why

Os PRs 66 e 67 do Dependabot pedem pacotes da versão 11, e o EF Core 11 não roda no .NET 10.

## What Changes

- Os seis projetos, o CI e a imagem da API passam para o .NET 11.
- O EF Core, o ASP.NET Core, o Npgsql, o Swashbuckle e o Serilog sobem para a 11.
- A conexão com o banco fixa o Postgres 14 como versão mínima do servidor.
- O README mostra as versões novas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `atualizacao-dependencias`: a versão mínima do Postgres passa a ser fixada no código.

## Impact

- **API**: arquivos `.csproj`, `Program.cs`, `ConfiguracaoPostgres.cs`, `Dockerfile` e `backend.yml`. Não há migration nova.
- **Desenvolvimento local**: rodar a API exige o SDK do .NET 11.
