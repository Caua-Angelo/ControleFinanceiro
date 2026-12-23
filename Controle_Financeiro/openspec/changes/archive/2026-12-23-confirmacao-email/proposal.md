# Proposal

## Why

O cadastro aceita qualquer e-mail, mesmo inventado ou de outra pessoa, e a conta já nasce liberada. Isso facilita criar contas em série para encher o banco de lixo e deixa alguém ocupar o e-mail de outra pessoa. O envio de e-mail pelo Brevo já funciona em produção, então dá para exigir a confirmação sem serviço novo.

## What Changes

- Quem está com o e-mail sem confirmar entra normalmente, mas vê um **modal que não fecha** até confirmar. O modal mostra o e-mail da conta e os botões "Enviar link", "Já confirmei" e "Sair".
- **A API também bloqueia**: enquanto o e-mail não for confirmado, ela recusa ver ou gravar transações, cartões, categorias e compras parceladas. Só o modal não protegeria, porque dá para chamar a API por fora do site.
- **Vale para todas as contas**, inclusive as que já existem. Elas veem o modal uma vez, confirmam e seguem com tudo o que já lançaram.
- O cadastro manda o link sozinho e já entra na conta, com o modal aberto. O link é de uso único e vale 24 horas.
- Tela nova `/confirmar-email`, aberta pelo link, com um botão "Confirmar e-mail".
- No máximo 3 e-mails de confirmação por hora para a mesma conta e 200 por dia no total, para que cadastros em massa não gastem a cota do Brevo (300 por dia no plano grátis) e parem a recuperação de senha.
- Trocar a senha por "Esqueci minha senha" também confirma o e-mail, porque prova o acesso à caixa de entrada.
- Conta **nova** que passa 7 dias sem confirmar é apagada, o que libera o e-mail. Conta que já existia antes da mudança nunca é apagada.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: modal e bloqueio na API até confirmar, link de confirmação, envio e limpeza das contas novas abandonadas.
- `recuperacao-senha`: a troca de senha pelo link também confirma o e-mail.

## Impact

- **Banco**: migration aditiva com as colunas `EmailConfirmadoEm` e `CriadoEm` em `Usuario` e a tabela `TokenConfirmacaoEmail`. O script precisa rodar no Supabase antes do merge.
- **API**: `Usuario`, `AuthService`, `AuthController`, `VersaoSessaoJwt`, autorização das rotas, `RecuperacaoSenhaService`, a fila e o worker de e-mail e `IEmailSender`. Sem pacote novo.
- **Site**: `ModalConfirmarEmail` e `ConfirmarEmailPage` (novos), `PrivateRoute`, `RegisterPage`, `AuthService.ts`, `ApiService.ts` e `app.tsx`.
- **Render**: nenhuma variável nova obrigatória. As de e-mail e `Frontend__BaseUrl` já existem.

## Fora do escopo

- Trocar o e-mail da conta pela tela, captcha e login em dois fatores.
- Esconder no cadastro que um e-mail já tem conta: a resposta "E-mail já cadastrado." continua.
- Limite de uso por conta, que está na change `limite-por-usuario`.
