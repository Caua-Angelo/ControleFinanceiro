# Tasks

Caminhos do back a partir de `Back-End/ControleFinanceiro.Test` e do front a partir de `Front-End/Controle_Financeiro`.

## 1. Domínio e banco

- [ ] 1.1 Adicionar `ConfirmacaoPendenteDesde` em `Usuario`, com métodos para exigir e concluir a confirmação, e fazer `RedefinirSenha` concluir a confirmação. Verificação: `Unit/Domain/UsuarioTests.cs`.
- [ ] 1.2 Criar `TokenConfirmacaoEmail` com validade e uso único. Verificação: `Unit/Domain/TokenConfirmacaoEmailTests.cs` (válido, vencido, usado duas vezes).
- [ ] 1.3 Criar o repositório: buscar por hash, contar por conta e no total desde uma data, invalidar links abertos e apagar contas pendentes vencidas. Verificação: `Integration/Repositories/TokenConfirmacaoEmailRepositoryTests.cs` (a limpeza não apaga conta confirmada, antiga nem pendente recente).
- [ ] 1.4 Gerar a migration aditiva `AdicionaConfirmacaoEmail` e o script do Supabase, com RLS na tabela nova. Verificação: `Integration/Migrations/ConfirmacaoEmailMigrationTests.cs` com Postgres (contas existentes ficam sem pendência, `Down` desfaz).

## 2. Serviço e e-mail

- [ ] 2.1 Adicionar o e-mail de confirmação ao `IEmailSender`, no SMTP e no log. Verificação: `Unit/Services/EmailSenderTests.cs` (link, validade, aviso para ignorar, log sem token nem e-mail inteiros).
- [ ] 2.2 Fazer a fila e o worker aceitarem os dois tipos de pedido. Verificação: `Unit/Services/FilaEmailTests.cs` (cada pedido chega ao serviço certo e uma falha não para os seguintes).
- [ ] 2.3 Criar `ConfirmacaoEmailService`: envio com os limites por conta e diário, confirmação e limpeza. Verificação: `Unit/Services/ConfirmacaoEmailServiceTests.cs`.

## 3. API

- [ ] 3.1 Criar a conta como pendente no cadastro e recusar o login com 403 só depois de conferir a senha. Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` (cadastro, 403 com senha certa, 401 com senha errada, conta antiga entra).
- [ ] 3.2 Criar `POST /api/Auth/confirmar-email` (204 ou 400) e `POST /api/Auth/reenviar-confirmacao` (200 neutro ou 429). Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` (fluxo completo, resposta igual nos três casos, limite por IP, token de um fluxo recusado no outro).
- [ ] 3.3 Conferir que a troca de senha libera a conta pendente. Verificação: `Integration/Controllers/RecuperacaoSenhaControllerTests.cs`.
- [ ] 3.4 Adicionar `ConfirmacaoEmail:Obrigatoria`, ligada por padrão, com aviso no log quando desligada em produção, e desligá-la na `CustomWebApplicationFactory`. Verificação: `Integration/Controllers/ConfirmacaoEmailControllerTests.cs` (padrão ligado e comportamento desligado).

## 4. Site

- [ ] 4.1 Adicionar `confirmarEmail` e `reenviarConfirmacao` em `AuthService.ts` e as duas rotas à lista pública de `ApiService.ts`. Verificação: `src/Services/AuthService.test.ts` e `src/Services/ApiService.test.ts`.
- [ ] 4.2 Mostrar o aviso de link enviado e o reenvio depois do cadastro. Verificação: `src/Pages/RegisterPage.test.tsx`.
- [ ] 4.3 Mostrar no login o aviso de e-mail não confirmado e o reenvio quando a API responder 403. Verificação: `src/Pages/LoginPage.test.tsx`.
- [ ] 4.4 Criar `ConfirmarEmailPage` e a rota pública `/confirmar-email`. Verificação: `src/Pages/ConfirmarEmailPage.test.tsx` (token sai da URL, nada é chamado antes do clique, sucesso, link inválido, tela sem token).

## 5. Conferência geral

- [ ] 5.1 Atualizar o README e o `appsettings.Example.json` com as chaves novas e o uso local.
- [ ] 5.2 Rodar os testes do back com Postgres, os do front, lint, build, o script do Supabase em um banco temporário e `openspec validate confirmacao-email --strict`.
- [ ] 5.3 Testar o fluxo inteiro localmente com `Email__PickupDirectory`: cadastro, login recusado, link do `.eml`, confirmação e login.

## Workflow follow-up

- Rodar o script no Supabase antes do merge.
- Conferir em produção com uma conta antiga e uma nova, e depois arquivar a change.
