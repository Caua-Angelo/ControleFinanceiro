# Proposal

## Why

O e-mail é gravado em minúsculas, mas a busca compara o texto exatamente como foi digitado. Por isso, quem já tem conta como `ana@teste.com` consegue cadastrar `ANA@teste.com` e fica com duas contas no mesmo e-mail, e quem digita uma maiúscula no login recebe "Credenciais inválidas". Além disso, sobraram 2 alertas de vulnerabilidade nos pacotes do front-end.

## What Changes

- Cadastro e login passam a ignorar maiúsculas e espaços nas pontas do e-mail, como a recuperação de senha já faz.
- O cadastro com um e-mail que só muda nas maiúsculas é recusado como e-mail já cadastrado.
- `semver` e `zod` sobem para as versões corrigidas no `package-lock.json`.

Fora desta change: o índice único no banco, que precisa antes conferir se já existem contas repetidas.

## Capabilities

### New Capabilities

- `conta-usuario`: como o e-mail identifica a conta no cadastro e no login.

### Modified Capabilities

Nenhuma. A recuperação de senha mantém o comportamento atual.

## Impact

- **API**: `Usuario`, `UsuarioRepository` e `RecuperacaoSenhaService`. Rotas, códigos HTTP e mensagens não mudam.
- **Banco**: sem migration.
- **Site**: só o `package-lock.json`. Os dois pacotes são de desenvolvimento e não vão para o site publicado.
