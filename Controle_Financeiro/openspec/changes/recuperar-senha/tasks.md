# Tasks

## 1. Domínio e banco

- [x] 1.1 Criar a entidade `TokenRecuperacaoSenha` em `ControleFinanceiro.Domain/Models` (`UsuarioId`, `HashToken`, `CriadoEm`, `ExpiraEm`, `UsadoEm`) com os métodos `EstaValido(agora)` e `MarcarComoUsado(agora)`; recusar hash vazio e validade não posterior à criação. Verificação: `ControleFinanceiro.Test/Unit/Domain/TokenRecuperacaoSenhaTests.cs` cobre token válido, vencido, já usado e uso duplo, e passa em `dotnet test`.
- [x] 1.2 Adicionar `VersaoSessao` em `Usuario` e o método `RedefinirSenha(novaSenhaHash)`, que troca o hash e incrementa a versão. Verificação: novos casos em `ControleFinanceiro.Test/Unit/Domain/UsuarioTests.cs` (versão sobe a cada troca, hash vazio recusado) passando.
- [x] 1.3 Criar `ConfigurationTokenRecuperacaoSenha` (tabela, FK com cascade, índice único em `HashToken`, índice em `UsuarioId, CriadoEm`), `ITokenRecuperacaoSenhaRepository` e o repositório (buscar por hash, contar pedidos do usuário desde uma data, invalidar tokens abertos do usuário). Verificação: `ControleFinanceiro.Test/Integration/Repositories/TokenRecuperacaoSenhaRepositoryTests.cs` com banco em memória passando.
- [x] 1.4 Gerar a migration `AdicionaRecuperacaoSenha` (tabela nova e `VersaoSessao int not null default 0`), aditiva, com `Down` que remove as duas. Verificação: `ControleFinanceiro.Test/Integration/Migrations/RecuperacaoSenhaMigrationTests.cs` com `PostgresMigrationFixture` confere que usuários existentes ficam com versão 0 e a tabela existe; rodar com `TEST_POSTGRES_CONNECTION` apontando para o `pg-local` (nunca o Supabase).

## 2. Serviço de recuperação e e-mail

- [x] 2.1 Criar `IEmailSender` em `Domain` e, em `Data`, `SmtpEmailSender` (configuração `Email:Host`, `Email:Port`, `Email:User`, `Email:Password`, `Email:From` e `Email:FromName`, TLS, pensado para o SMTP do Brevo; assunto "Recuperação de senha – Octapod" (o nome da marca na tela) e corpo em texto simples com o link, a validade de 30 minutos e o aviso para ignorar se não pediu) e `LogEmailSender` (destinatário mascarado, só os últimos 4 caracteres do token); registrar um ou outro em `Program.cs` conforme `Email:Host`. Verificação: `ControleFinanceiro.Test/Unit/Services/EmailSenderTests.cs` confere a escolha pela configuração e que o log não contém o token completo nem o e-mail inteiro.
- [x] 2.2 Criar `RecuperacaoSenhaService.SolicitarAsync(email)`: normaliza o e-mail; se o usuário existe e tem menos de 3 pedidos na última hora, invalida tokens abertos, gera token de 32 bytes (`RandomNumberGenerator`, Base64Url), salva só o SHA-256 com validade de 30 minutos e envia o e-mail com `<Frontend:BaseUrl>/redefinir-senha#token=...`; falha no envio só vai para o log. Verificação: `ControleFinanceiro.Test/Unit/Services/RecuperacaoSenhaServiceTests.cs` cobre e-mail inexistente (nada enviado), e-mail com maiúsculas e espaços, hash salvo diferente do token enviado, invalidação do token anterior, 4º pedido na hora sem token novo e falha do provedor sem exceção.
- [x] 2.3 Criar `RecuperacaoSenhaService.RedefinirAsync(token, novaSenha)`: recusa senha com menos de 8 caracteres sem consumir o token; recusa token inexistente, vencido ou usado com "Link inválido ou expirado. Peça um novo."; em sucesso grava o BCrypt da nova senha via `Usuario.RedefinirSenha` e marca o token como usado na mesma gravação. Verificação: casos em `RecuperacaoSenhaServiceTests.cs` para cada recusa, para o sucesso e para o uso duplo.
- [x] 2.4 Criar a fila em memória (`Channel`) e o `BackgroundService` que processa os pedidos, para a resposta não depender de o e-mail existir nem do envio. Verificação: `ControleFinanceiro.Test/Unit/Services/FilaRecuperacaoSenhaTests.cs` confere que um pedido enfileirado chega ao serviço e que uma exceção num pedido não para o processamento dos seguintes.

## 3. API, sessões e logs

- [x] 3.1 Adicionar `POST /api/Auth/esqueci-senha` (200 com a mensagem neutra, 400 para formato inválido) e `POST /api/Auth/redefinir-senha` (204, ou 400 com a mensagem do serviço) em `AuthController`. Verificação: `ControleFinanceiro.Test/Integration/Controllers/RecuperacaoSenhaControllerTests.cs` com `CustomWebApplicationFactory` e um `IEmailSender` falso: resposta idêntica para e-mail cadastrado e não cadastrado, fluxo completo pedido → troca → login com a senha nova aceito e a antiga recusada, e reuso do link recusado.
- [x] 3.2 Configurar `AddRateLimiter` com as políticas `recuperacao-pedido` (5/15 min por IP) e `recuperacao-troca` (10/15 min por IP), resposta 429 com `{ mensagem }`, e `UseForwardedHeaders` para o IP vir do proxy do Render. Verificação: caso em `RecuperacaoSenhaControllerTests.cs` em que o 6º pedido do mesmo IP recebe 429 com a mensagem de muitas tentativas (limites lidos da configuração para o teste não esperar 15 minutos).
- [x] 3.3 Incluir a claim `sv` no JWT e validar em `JwtBearerEvents.OnTokenValidated` contra `Usuario.VersaoSessao` (token sem `sv` conta como 0). Verificação: `ControleFinanceiro.Test/Integration/Controllers/SessaoAposTrocaSenhaTests.cs`: JWT de antes da troca recebe 401 numa rota autenticada, JWT novo é aceito e JWT antigo sem `sv` continua aceito enquanto a versão for 0.
- [x] 3.4 Mascarar `senha`, `novaSenha`, `confirmacaoSenha`, `token` e `email` no corpo registrado pelo `ExceptionMiddleware` (corpo que não é JSON registra só o tamanho). Verificação: `ControleFinanceiro.Test/Unit/Middlewares/ExceptionMiddlewareTests.cs` com um logger de teste confere que login com senha errada e troca com token inválido geram log sem a senha, sem o token e sem o e-mail.

## 4. Front-end

- [x] 4.1 Adicionar `pedirRecuperacaoSenha(email)` e `redefinirSenha(token, novaSenha)` em `Services/AuthService.ts` e evitar o redirecionamento do interceptor de 401 de `ApiService.ts` nas rotas públicas de autenticação. Verificação: `src/Services/AuthService.test.ts` (rotas e corpos chamados) e novo caso em `src/Services/ApiService.test.ts` (401 em `/auth/redefinir-senha` não redireciona) passando em `npm test`.
- [x] 4.2 Adicionar o link "Esqueci minha senha" em `LoginPage.tsx`, que navega para `/esqueci-senha`. Verificação: novo caso em `src/Pages/LoginPage.test.tsx`.
- [x] 4.3 Criar `Pages/EsqueciSenhaPage.tsx` e a rota pública `/esqueci-senha`: campo de e-mail validado, mensagem neutra depois de enviar (com a dica de olhar o spam), mensagem de 429 quando houver e link de volta ao login. Verificação: `src/Pages/EsqueciSenhaPage.test.tsx` cobre e-mail inválido sem chamar a API, mensagem neutra após sucesso e a mensagem de muitas tentativas.
- [x] 4.4 Criar `Pages/RedefinirSenhaPage.tsx` e a rota pública `/redefinir-senha`: lê o token de `location.hash` e limpa a URL com `history.replaceState`; pede nova senha e confirmação (mínimo de 8 caracteres, iguais); sem token mostra link inválido com o link para pedir de novo; em sucesso vai para `/login` com "Senha alterada. Entre com a nova senha."; em erro mostra a mensagem da API. Verificação: `src/Pages/RedefinirSenhaPage.test.tsx` cobre token lido e removido da URL, senhas diferentes e senha curta sem chamar a API, tela sem token, sucesso e link expirado.
- [x] 4.5 Conferir as duas telas novas em 360px e 1440px com o mesmo visual do login. Verificação: `src/Pages/EsqueciSenhaPage.test.tsx` e `src/Pages/RedefinirSenhaPage.test.tsx` conferem as classes de layout compartilhadas com o login; complemento manual com prints locais em `C:\ControleFinanceiro\prints\`.

## 5. Verificação final

- [x] 5.1 Rodar `dotnet test` no Back-End, `npm test`, `npm run lint` e `npm run build` no Front-End e `openspec validate recuperar-senha --strict`, tudo sem erro.
- [x] 5.2 Teste de ponta a ponta local com a API apontando para o `pg-local` e sem SMTP: pedir a recuperação de um usuário de teste, pegar o link no arquivo `.eml` gravado pela pasta de teste (`Email__PickupDirectory`; o log mostra só os 4 últimos caracteres do token, como pede a spec), trocar a senha, entrar com a nova e ver a sessão de outra aba cair para o login.

## Workflow follow-up

- Fazer backup do Supabase e conferir o arquivo antes de aplicar a migration em produção.
- Cauã cria a conta no Brevo, verifica o remetente e gera a chave SMTP, seguindo os passos da decisão 5 do `design.md`.
- Criar no Render, no serviço da API: `Email__Host`, `Email__Port`, `Email__User`, `Email__Password`, `Email__From`, `Email__FromName` e `Frontend__BaseUrl` (este com o endereço atual da Vercel).
- Depois do deploy, testar com uma conta própria: pedido, e-mail recebido, troca e login.
- Arquivar a change com `openspec archive recuperar-senha`.
