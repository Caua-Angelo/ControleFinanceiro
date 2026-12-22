# Tasks

## 1. E-mail único

- [x] 1.1 Criar `Usuario.NormalizarEmail` e usá-lo na entidade, em `UsuarioRepository.GetByEmailAsync` e em `RecuperacaoSenhaService`. Verificação: `Unit/Domain/UsuarioTests.cs` e `Integration/Repositories/UsuarioRepositoryTests.cs`.
- [x] 1.2 Cobrir cadastro repetido e login com maiúsculas e espaços pela API. Verificação: `Integration/Controllers/AuthControllerTests.cs`.

## 2. Alertas do front-end

- [x] 2.1 Atualizar `semver` e `zod` no `package-lock.json`. Verificação: `npm audit` sem alertas e `npm test`, `npm run lint` e `npm run build` sem erros.

## 3. Conferência geral

- [x] 3.1 Rodar `dotnet test` na solução inteira, com Postgres, e `openspec validate email-unico --strict`.

## Workflow follow-up

- Conferir no Supabase se já existem contas com o mesmo e-mail.
- Depois disso, criar o índice único em uma change própria.
