# Proposal

## Why

O cadastro aceita qualquer e-mail, mesmo inventado ou de outra pessoa, e a conta já nasce liberada. Isso facilita criar contas em série para encher o banco de lixo e deixa alguém ocupar o e-mail de outra pessoa. O envio de e-mail pelo Brevo já funciona em produção, então dá para exigir a confirmação sem serviço novo.

## What Changes

- O cadastro cria a conta como **pendente** e manda um e-mail com um link de confirmação, de uso único e válido por 24 horas.
- **Conta pendente não entra**: com a senha certa, o login responde que falta confirmar o e-mail e a tela oferece reenviar o link. Com a senha errada, a resposta continua "Credenciais inválidas.".
- Depois do cadastro, a tela mostra "Enviamos um link para o seu e-mail" em vez de mandar para o login sem explicação.
- Tela nova `/confirmar-email`, com um botão "Confirmar e-mail".
- Reenvio do link com resposta neutra, no máximo 5 pedidos por IP a cada 15 minutos e 3 e-mails por hora para a mesma conta.
- No máximo 200 e-mails de confirmação a cada 24 horas no total, para que cadastros em massa não gastem a cota do Brevo (300 por dia no plano grátis) e parem a recuperação de senha.
- Trocar a senha por "Esqueci minha senha" também confirma o e-mail, porque prova o acesso à caixa de entrada.
- Conta que passa 7 dias sem confirmar é apagada, o que libera o e-mail.
- **Contas que já existem continuam entrando normalmente**, sem precisar confirmar.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: conta pendente, link de confirmação, login só com e-mail confirmado, reenvio e limpeza das contas pendentes.
- `recuperacao-senha`: a troca de senha pelo link também confirma o e-mail.

## Impact

- **Banco**: migration aditiva com a coluna `ConfirmacaoPendenteDesde` em `Usuario` e a tabela `TokenConfirmacaoEmail`. O script precisa rodar no Supabase antes do merge.
- **API**: `Usuario`, `AuthService`, `AuthController`, `RecuperacaoSenhaService`, a fila e o worker de e-mail, `IEmailSender` e `LimitesAcesso`. Sem pacote novo.
- **Site**: `RegisterPage`, `LoginPage`, `ConfirmarEmailPage` (nova), `AuthService.ts`, `ApiService.ts` e `app.tsx`.
- **Render**: nenhuma variável nova obrigatória. As de e-mail e `Frontend__BaseUrl` já existem.

## Fora do escopo

- Trocar o e-mail da conta pela tela, captcha e login em dois fatores.
- Esconder no cadastro que um e-mail já tem conta: a resposta "E-mail já cadastrado." continua.
- Limite de uso por conta já logada, que está na change `limite-por-usuario`.
