# Proposal

## Why

Hoje quem esquece a senha não tem como voltar à própria conta: o login só aceita e-mail e senha, e não existe nenhum caminho para trocar a senha sem estar logado. Com o site em produção e usuários reais, isso vira uma conta perdida (e todos os lançamentos dela) por causa de uma senha esquecida.

## What Changes

- Link **"Esqueci minha senha"** na tela de login, que leva a uma tela onde a pessoa informa o e-mail.
- Pedido de recuperação com **resposta neutra**: a mesma mensagem e o mesmo código HTTP, exista ou não o e-mail, para não revelar quem tem conta.
- Se o e-mail existe, a API gera um **token aleatório de uso único**, guarda **só o hash** dele, com **validade de 30 minutos**, e manda por e-mail um link para a tela de nova senha. Um pedido novo invalida os tokens anteriores ainda não usados.
- Tela **"Nova senha"** com as mesmas regras do cadastro (mínimo de 8 caracteres) e confirmação da senha. Depois de trocar, o token deixa de valer e a pessoa volta ao login.
- **Limite de tentativas**: por IP nas duas rotas novas e por e-mail no pedido (no máximo 3 pedidos por hora para o mesmo e-mail, sem avisar quem pediu).
- **Sessões antigas encerradas**: trocar a senha invalida os JWT emitidos antes da troca, em qualquer aparelho.
- **Logs sem dados sensíveis**: o registro de erros da API deixa de gravar senha, token e e-mail do corpo das requisições. Hoje um login com senha errada grava a senha digitada no log; isso também é corrigido.
- **Envio de e-mail pelo Brevo, por SMTP** (decisão do Cauã), configurado por variáveis de ambiente no Render (servidor, porta, usuário, senha e remetente), sem nenhum segredo no código. O e-mail leva um **link** (não um código de 6 dígitos) para o endereço atual do front na Vercel, guardado numa variável. Sem configuração (desenvolvimento e testes), o e-mail é só registrado no log de desenvolvimento, sem o token completo.
- **Migration nova**: tabela de tokens de recuperação e uma coluna de versão de sessão no usuário. Antes de aplicar em produção, backup do Supabase, como na feature 001.

## Capabilities

### New Capabilities
- `recuperacao-senha`: pedido de recuperação por e-mail, token de uso único, troca de senha, limites de tentativa, encerramento das sessões antigas e o que pode ou não aparecer nos logs desse fluxo e do login.

### Modified Capabilities

Nenhuma. As specs atuais (`identidade-visual`, `layout-telas`, `resumo-calendario-abas`, `resumo-filtro-mensal`) não cobrem login nem cadastro.

## Impact

- **Back-End**:
  - `Domain`: entidade nova de token de recuperação e versão de sessão em `Usuario`.
  - `Application`: serviço de recuperação de senha. A interface de envio de e-mail fica em `Domain`, como `IJwtService`.
  - `Data`: repositório, configuração EF e migration.
  - `API`: duas rotas públicas novas em `AuthController`, rate limiter nativo do ASP.NET Core, checagem da versão de sessão na validação do JWT e máscara de campos sensíveis no `ExceptionMiddleware`.
  - Nenhum pacote NuGet novo: envio por SMTP com `System.Net.Mail` e rate limiting nativo do framework.
- **Front-End**:
  - Link no `LoginPage`.
  - Páginas novas `EsqueciSenhaPage` e `RedefinirSenhaPage`, rotas públicas `/esqueci-senha` e `/redefinir-senha`.
  - Funções novas em `AuthService.ts`.
  - O interceptor de 401 de `ApiService.ts` não deve redirecionar nessas rotas.
- **Banco**: migration aditiva (tabela nova e coluna com valor padrão). Precisa de backup do Supabase antes de aplicar em produção.
- **Operação**:
  - Variáveis de ambiente novas no Render para o SMTP e para a URL do front usada no link.
  - Conta no Brevo (plano grátis, até 300 e-mails por dia), com o remetente verificado e uma chave SMTP.
- **Testes**: xUnit (unitários e de integração com `CustomWebApplicationFactory`) no back-end e Vitest no front-end, em cada tarefa.
