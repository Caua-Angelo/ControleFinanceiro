# Tasks

## 1. Regras e banco

- [x] 1.1 Fazer `PUT /api/usuarios/me` gravar no banco. Verificação: `Integration/Controllers/UsuarioControllerTests.cs`, lendo de novo depois de salvar.
- [x] 1.2 Adicionar `NovoEmail` ao link de confirmação, com migration e script do Supabase. Verificação: novo `Integration/Migrations/TrocaEmailMigrationTests.cs`, rodado num Postgres local.

## 2. API

- [x] 2.1 Criar `POST /api/usuarios/me/email` com senha atual e envio do link. Verificação: novo `Integration/Controllers/TrocaEmailControllerTests.cs` (senha errada, e-mail usado, limites, login antigo ainda vale).
- [x] 2.2 Concluir a troca pelo link e avisar o e-mail antigo. Verificação: `TrocaEmailControllerTests.cs` (login novo, sessão antiga recusada, link de recuperação cancelado, e-mail ocupado, link vencido, falha no aviso).

## 3. Site

- [x] 3.1 Criar a tela "Perfil" com os dados pessoais e o e-mail. Verificação: novo `Pages/Perfil.test.tsx` (carregar, salvar, erro da API, pedido de troca).
- [x] 3.2 Adicionar "Perfil" ao menu e levar ao login depois de confirmar a troca. Verificação: `Components/layout.test.tsx` e `Pages/ConfirmarEmailPage.test.tsx`.

## 4. Conferência geral

- [x] 4.1 Rodar os testes do back-end, inclusive os de Postgres, e `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
- [ ] 4.2 Antes do merge, o Cauã roda o script no Supabase.
