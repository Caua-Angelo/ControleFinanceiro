# Design

## Context

Ver proposal.md (Why). O estado atual relevante:

- `Usuario` guarda `HashSenha` com BCrypt e já tem `AlterarSenha(novaSenhaHash)`. O e-mail é salvo em minúsculas e não tem índice único no banco; a unicidade é checada em `AuthService.RegisterAsync`.
- `AuthService.LoginAsync` gera o JWT em `JwtService` (HmacSha256, 8 horas, claims de id, e-mail e nome). Não existe nada para revogar um JWT antes de ele vencer.
- `ExceptionMiddleware` registra o corpo inteiro da requisição em todo erro (`DeserializarBody(body) => body`). Hoje, um login com senha errada grava a senha digitada no log.
- `Program.cs` não tem rate limiting. A API roda no Render (atrás de proxy) e o banco de produção é o Supabase.
- Testes de integração usam `CustomWebApplicationFactory` com banco em memória e `appsettings.Testing.json`. A migration da feature 001 foi testada com `PostgresMigrationFixture`, que só roda com `TEST_POSTGRES_CONNECTION`.
- No front, `ApiService.ts` redireciona para `/login` em todo 401 que não seja do próprio login, e só existem as rotas públicas `/login` e `/register`.

## Goals / Non-Goals

**Goals:**
- Fluxo completo de recuperação sem pacote NuGet ou npm novo.
- Nenhum segredo (token, senha, credencial SMTP) em texto puro no banco, no código ou nos logs.
- Testável de ponta a ponta sem mandar e-mail de verdade.

**Non-Goals:**
- Trocar a senha estando logado (tela de perfil). Fica para outra change.
- Confirmação de e-mail no cadastro, login social e autenticação em dois fatores.
- Índice único de e-mail no banco: pode haver duplicados antigos, e corrigir isso pede uma limpeza de dados à parte.
- Rate limit no login e no cadastro. A infraestrutura fica pronta, mas aplicar nessas rotas muda o comportamento atual e fica para outra change.

## Decisions

### 1. Token aleatório com hash SHA-256, numa tabela própria
Tabela `TokenRecuperacaoSenha` com `Id`, `UsuarioId` (FK com cascade), `HashToken` (SHA-256 em hexadecimal, índice único), `CriadoEm`, `ExpiraEm` e `UsadoEm` (nulo até usar). O token tem 32 bytes de `RandomNumberGenerator`, em Base64Url.
- **Por que SHA-256 e não BCrypt:** o token tem 256 bits de entropia, então não dá para adivinhar por força bruta, e um hash rápido permite achar o registro direto pelo índice. BCrypt exigiria percorrer os tokens de cada usuário.
- **Por que uma tabela e não colunas em `Usuario`:** guarda o histórico para o limite de 3 por hora e deixa `Usuario` como está.
- **Alternativa descartada:** JWT assinado como token de recuperação. Não dá para garantir uso único sem guardar estado no banco, então não economiza nada.

### 2. Versão de sessão para derrubar JWT antigos
Coluna `VersaoSessao` (int, padrão 0) em `Usuario`, incrementada por um método de domínio junto com a troca de senha. O JWT ganha a claim `sv`. Em `JwtBearerEvents.OnTokenValidated`, a API compara `sv` com a versão do usuário no banco e falha a autenticação se for diferente (ou se o usuário não existir).
- **Custo:** uma consulta leve por requisição autenticada (busca por chave primária, só a coluna). Para o volume do projeto é aceitável. Se pesar, dá para pôr um cache de memória curto depois, sem mudar a spec.
- **Tokens já emitidos sem `sv`:** tratados como versão 0, então continuam valendo até a primeira troca de senha. Ninguém é deslogado no deploy.
- **Alternativa descartada:** lista negra de JWT. Exige guardar cada token e limpar a lista, mais trabalho para o mesmo efeito.

### 3. Resposta neutra e tempo constante
O endpoint de pedido valida o formato do e-mail, normaliza (trim e minúsculas) e responde sempre `200` com a mensagem neutra. A busca do usuário, a geração do token e o envio vão para uma fila em memória (`Channel<T>`) consumida por um `BackgroundService`. Assim o tempo de resposta não depende de o e-mail existir nem do provedor de e-mail.
- **Trade-off:** se a API reiniciar com um pedido na fila, ele se perde, e a pessoa pede de novo. É aceitável para recuperação de senha.
- **Alternativa descartada:** fazer tudo na requisição e somar um atraso artificial. O atraso nunca fica igual ao tempo real do envio, e a resposta fica lenta para todo mundo.

### 4. Rate limiting nativo do ASP.NET Core
`AddRateLimiter` com duas políticas de janela fixa particionadas por IP: `recuperacao-pedido` (5 a cada 15 minutos) e `recuperacao-troca` (10 a cada 15 minutos). Resposta 429 com `{ mensagem }`, no mesmo formato do `ExceptionMiddleware`. O IP vem de `UseForwardedHeaders` com `X-Forwarded-For`, porque o Render fica na frente da API. O limite de 3 tokens por hora por e-mail é checado no serviço, contando os registros da tabela.
- **Limitação:** o limitador nativo guarda as contagens em memória, então zeram quando a API reinicia e não são compartilhadas entre instâncias. O Render roda uma instância só.

### 5. Envio de e-mail pelo Brevo, por SMTP, configurado pelo ambiente
**Decisões do Cauã:** provedor Brevo; o e-mail manda um link (não um código de 6 dígitos); o link aponta para o endereço atual do front na Vercel (`https://controle-financeiro-theta-sooty.vercel.app`), guardado numa variável no Render, para que trocar de domínio depois seja só mudar a variável.

Interface `IEmailSender` em `Domain` (como `IJwtService`) e duas implementações em `Data`: `SmtpEmailSender` (`System.Net.Mail`, TLS) e `LogEmailSender` (registra só destinatário mascarado e os últimos 4 caracteres do token). A escolha vem da configuração: com `Email__Host` preenchido usa SMTP, sem ele usa o log. Para testes locais, `Email__PickupDirectory` faz o `SmtpEmailSender` gravar o e-mail como arquivo `.eml` numa pasta em vez de enviar; assim dá para abrir o link sem o token completo aparecer no log.
- **Por que SMTP e não a API HTTP do Brevo:** não precisa de pacote novo e, se um dia trocar de provedor, basta mudar as variáveis.
- Nenhuma dessas variáveis vai para `appsettings*.json` versionado.

**Variáveis de ambiente a criar no Render** (serviço da API, em Environment). O `__` duplo é como o ASP.NET Core lê `Email:Host` de uma variável:

| Variável | O que é |
|---|---|
| `Email__Host` | servidor SMTP do Brevo |
| `Email__Port` | porta SMTP do Brevo |
| `Email__User` | login SMTP mostrado no painel do Brevo |
| `Email__Password` | chave SMTP gerada no Brevo (segredo) |
| `Email__From` | e-mail remetente verificado no Brevo |
| `Email__FromName` | nome que aparece como remetente |
| `Frontend__BaseUrl` | endereço do front usado no link |

**Passos para criar a conta no Brevo e a chave SMTP** (feitos pelo Cauã; eu não crio contas nem vejo a chave):
1. Criar a conta em brevo.com no plano grátis e confirmar o e-mail de cadastro.
2. Em Configurações → Remetentes, domínios e IPs → Remetentes, adicionar o e-mail que vai aparecer como remetente e confirmar pelo link que o Brevo manda para ele.
3. Em Configurações → SMTP e API → aba SMTP, anotar o servidor, a porta e o login mostrados ali, e clicar em "Gerar nova chave SMTP". A chave só aparece uma vez: colar direto em `Email__Password` no Render, sem salvar em arquivo nem mandar em mensagem.
4. Preencher as outras variáveis da tabela no Render com os dados do passo 3, o remetente do passo 2 e o endereço da Vercel.
5. Opcional, para cair menos no spam: se um dia houver domínio próprio, autenticar o domínio no Brevo (SPF e DKIM). Com o Gmail como remetente funciona, mas o Brevo pode avisar que a entrega fica pior.

### 6. Token no fragmento da URL
O link é `<Frontend__BaseUrl>/redefinir-senha#token=<token>`. O fragmento não vai na requisição ao servidor do front (Vercel) nem no cabeçalho Referer. A tela lê o token com `window.location.hash`, guarda em estado e limpa a URL com `history.replaceState` antes de qualquer outra coisa.

### 7. Logs sem dados sensíveis
O `ExceptionMiddleware` passa a mascarar, no JSON do corpo, os campos `senha`, `novaSenha`, `confirmacaoSenha`, `token` e `email` (sem diferenciar maiúsculas) antes de registrar. Se o corpo não for JSON válido, registra só o tamanho. Os eventos do fluxo de recuperação usam mensagens fixas com o id do usuário quando existe.

### 8. Front-end
- Páginas `EsqueciSenhaPage` e `RedefinirSenhaPage`, no mesmo layout de `LoginPage` e `RegisterPage`.
- Rotas públicas `/esqueci-senha` e `/redefinir-senha` em `App.tsx`.
- `AuthService.ts` ganha `pedirRecuperacaoSenha(email)` e `redefinirSenha(token, novaSenha)`.
- O interceptor de 401 de `ApiService.ts` não redireciona quando a requisição é de uma rota pública de autenticação. Um 401 numa rota autenticada, por exemplo depois da troca de senha em outro aparelho, já leva ao login como hoje.

### 9. Rotas da API
- `POST /api/Auth/esqueci-senha`, corpo `{ email }`: 200 com `{ mensagem }` neutra; 400 para formato inválido; 429 acima do limite.
- `POST /api/Auth/redefinir-senha`, corpo `{ token, novaSenha }`: 204 em caso de sucesso; 400 com "Link inválido ou expirado. Peça um novo." para token inexistente, vencido ou usado; 400 para senha curta; 429 acima do limite.
- Ambas sem `[Authorize]`.

## Risks / Trade-offs

- [E-mail cai no spam ou não chega] → remetente verificado no Brevo, texto simples e mensagem na tela dizendo para olhar o spam.
- [Render bloquear a porta SMTP de saída] → se o envio falhar por conexão recusada na porta padrão, trocar `Email__Port` para a porta alternativa que o Brevo também aceita (2525), sem mudar código. Conferir no primeiro teste em produção.
- [Consulta extra por requisição autenticada] → busca só a coluna `VersaoSessao` por chave primária. Se precisar, cache curto em memória depois.
- [Fila em memória perde pedidos num reinício] → a pessoa pede de novo; o token antigo nem chegou a ser gerado.
- [Rate limit zera num reinício] → aceitável com uma instância. Se escalar, troca por um armazenamento compartilhado.
- [E-mails duplicados antigos no banco] → o pedido usa o primeiro usuário com aquele e-mail, como o login faz hoje (`GetByEmailAsync`). Fica registrado como limitação conhecida.
- [Variáveis de SMTP erradas em produção] → o pedido continua neutro e a falha vai para o log. Na liberação, testar com uma conta própria antes de anunciar.

## Migration Plan

1. Migration aditiva `AdicionaRecuperacaoSenha`: cria `TokenRecuperacaoSenha` (com FK, índice único em `HashToken` e índice em `UsuarioId, CriadoEm`) e adiciona `VersaoSessao int not null default 0` em `Usuario`. Nenhum dado existente muda.
2. Testar a migration no Postgres local (`pg-local`, banco `controle_financeiro_dev`), com `PostgresMigrationFixture`.
3. **Antes de aplicar em produção: backup do Supabase**, guardado e conferido, como na feature 001.
4. Criar a conta no Brevo e configurar as 7 variáveis da tabela da decisão 5 no Render, aplicar a migration no Supabase e fazer o deploy da API e depois do front.
5. Conferir com uma conta própria: pedido, e-mail recebido, troca, login com a senha nova e derrubada da sessão antiga.
6. **Rollback:** o `Down` remove a tabela e a coluna; como é aditiva, voltar a versão anterior do código funciona sem desfazer a migration. Os JWT continuam válidos porque a versão antiga ignora a claim `sv`.

