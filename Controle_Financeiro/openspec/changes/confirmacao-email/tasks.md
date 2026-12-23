# Tasks

Caminhos do back a partir de `Back-End/ControleFinanceiro.Test` e do front a partir de `Front-End/Controle_Financeiro`.

## 1. Domínio e banco

- [ ] 1.1 Adicionar `EmailConfirmadoEm` e `CriadoEm` em `Usuario`, com o método de confirmar, e fazer `RedefinirSenha` confirmar o e-mail. Verificação: `Unit/Domain/UsuarioTests.cs`.
- [ ] 1.2 Criar `TokenConfirmacaoEmail` com validade e uso único. Verificação: `Unit/Domain/TokenConfirmacaoEmailTests.cs` (válido, vencido, usado duas vezes).
- [ ] 1.3 Criar o repositório: buscar por hash, contar por conta e no total desde uma data, invalidar links abertos e apagar contas novas abandonadas. Verificação: `Integration/Repositories/TokenConfirmacaoEmailRepositoryTests.cs` (a limpeza não apaga conta confirmada, recente nem com `CriadoEm` nulo).
- [ ] 1.4 Gerar a migration aditiva `AdicionaConfirmacaoEmail` e o script do Supabase, com RLS na tabela nova. Verificação: `Integration/Migrations/ConfirmacaoEmailMigrationTests.cs` com Postgres (contas e lançamentos existentes intactos, `Down` desfaz).

## 2. Serviço e e-mail

- [ ] 2.1 Adicionar o e-mail de confirmação ao `IEmailSender`, no SMTP e no log. Verificação: `Unit/Services/EmailSenderTests.cs` (link, validade, aviso para ignorar, log sem token nem e-mail inteiros).
- [ ] 2.2 Fazer a fila e o worker aceitarem os dois tipos de pedido. Verificação: `Unit/Services/FilaEmailTests.cs` (cada pedido chega ao serviço certo e uma falha não para os seguintes).
- [ ] 2.3 Criar `ConfirmacaoEmailService`: envio com os limites por conta e diário, confirmação e limpeza. Verificação: `Unit/Services/ConfirmacaoEmailServiceTests.cs`.

## 3. API

- [ ] 3.1 Bloquear com 403 e `EMAIL_NAO_CONFIRMADO` as rotas com login enquanto falta confirmar, liberando só a consulta da conta e o envio do link. Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` percorre todos os endpoints com `[Authorize]` e confere que só os dois ficam livres e que o mesmo JWT passa depois de confirmar.
- [ ] 3.2 Informar a confirmação na resposta do login e em `GET /api/usuarios/me`, e enviar o link no cadastro. Verificação: `Integration/Controllers/AuthControllerTests.cs` e `Integration/Controllers/UsuarioControllerTests.cs`.
- [ ] 3.3 Criar `POST /api/Auth/confirmar-email` (204 ou 400, sem login) e `POST /api/Auth/enviar-confirmacao` (204 ou 429, com login). Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` (fluxo completo, limites, token de um fluxo recusado no outro).
- [ ] 3.4 Conferir que a troca de senha confirma o e-mail. Verificação: `Integration/Controllers/RecuperacaoSenhaControllerTests.cs`.
- [ ] 3.5 Adicionar `ConfirmacaoEmail:Obrigatoria`, ligada por padrão, com aviso no log quando desligada em produção, e desligá-la na `CustomWebApplicationFactory`. Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` (padrão ligado e comportamento desligado).

## 4. Site

- [ ] 4.1 Adicionar `confirmarEmail` e `enviarConfirmacao` em `AuthService.ts`, guardar a confirmação no login e tratar o código `EMAIL_NAO_CONFIRMADO` em `ApiService.ts`, sem encerrar a sessão. Verificação: `src/Services/AuthService.test.ts` e `src/Services/ApiService.test.ts`.
- [ ] 4.2 Criar `ModalConfirmarEmail`. Verificação: `src/Components/ModalConfirmarEmail.test.tsx` (não fecha com Esc nem clique fora, envio, limite, "Já confirmei" nos dois casos, volta para a aba, "Sair").
- [ ] 4.3 Mostrar o modal em `PrivateRoute` sem carregar as páginas. Verificação: `src/routes/PrivateRoute.test.tsx`.
- [ ] 4.4 Entrar na conta depois do cadastro, com o modal aberto. Verificação: `src/Pages/RegisterPage.test.tsx`.
- [ ] 4.5 Criar `ConfirmarEmailPage` e a rota pública `/confirmar-email`. Verificação: `src/Pages/ConfirmarEmailPage.test.tsx` (token sai da URL, nada é chamado antes do clique, sucesso, link inválido, tela sem token).

## 5. Conferência geral

- [ ] 5.1 Atualizar o README e o `appsettings.Example.json` com as chaves novas e o uso local.
- [ ] 5.2 Rodar os testes do back com Postgres, os do front, lint, build, o script do Supabase em um banco temporário e `openspec validate confirmacao-email --strict`.
- [ ] 5.3 Testar o fluxo inteiro localmente com `Email__PickupDirectory`, com uma conta nova e uma antiga com lançamentos, e conferir o modal em 360px e 1440px.

## Workflow follow-up

- Antes do merge, conferir no Supabase os e-mails das contas atuais e rodar o script.
- Conferir em produção com a conta do Cauã e uma nova, e depois arquivar a change.
