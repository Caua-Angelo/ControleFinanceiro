# Tasks

## 1. Índice único

- [x] 1.1 Criar o índice em `ConfigurationUsuario` e a migration `IndiceUnicoEmailUsuario`, que normaliza os e-mails antes. Verificação: `Integration/Migrations/EmailUnicoMigrationTests.cs` (normaliza, cria o índice, falha com repetidos sem mudar nada, desfaz).
- [x] 1.2 Traduzir a violação do índice para "E-mail já cadastrado." em `UsuarioRepository.SaveAsync`. Verificação: `Integration/Migrations/EmailUnicoMigrationTests.cs` (dois cadastros que passam juntos pela conferência).

## 2. Conferência geral

- [x] 2.1 Rodar `dotnet test` com Postgres, o script do Supabase em um banco temporário e `openspec validate indice-email-unico --strict`.

## Workflow follow-up

- Rodar o script no Supabase antes do merge.
