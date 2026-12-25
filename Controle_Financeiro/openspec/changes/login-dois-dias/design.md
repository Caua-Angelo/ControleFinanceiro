# Design

## Context

- O Cauã pediu primeiro uma semana e, depois de ver o impacto na segurança, escolheu 2 dias (24/12/2026).
- O prazo está fixo em `JwtService.GenerateToken` (`AddHours(8)`). O site lê o vencimento de dentro do próprio token, então não precisa mudar.
- A API já confere, a cada pedido, a versão da sessão no banco (`VersaoSessaoJwt`). Trocar a senha pela recuperação ou trocar o e-mail muda essa versão e derruba os logins antigos. Conta apagada também perde o acesso na hora.

## Goals / Non-Goals

**Goals:**
- Entrar no máximo uma vez a cada 2 dias em cada aparelho.
- Manter o encerramento imediato dos logins antigos.

**Non-Goals:**
- Renovar o prazo sozinho, o que deixaria um login copiado valer para sempre enquanto fosse usado.
- Encerrar logins por um botão.

## Decisions

1. **Prazo fixo de 2 dias a partir da entrada.** É simples e tem um fim certo. Alternativa: renovar a cada uso, que pede token de renovação, tabela nova e mudança no site.
2. **Constante no código, e não variável no Render.** O prazo é regra do produto e quase não muda.
3. **O mesmo prazo no navegador e no app.** Separar os dois exigiria confiar no que o aparelho informa.

## Risks / Trade-offs

- [Aparelho perdido, emprestado ou computador compartilhado fica com o acesso aberto por até 2 dias] → usar o bloqueio de tela e "Sair" em aparelho que não é seu. Se perder o aparelho, trocar a senha em "Esqueci minha senha" derruba todos os logins.
- [Login copiado do navegador vale por mais tempo] → a política de conteúdo do site já impede scripts de fora de rodar e de mandar o login para outro endereço. A troca de senha também o derruba.
- [O botão "Sair" apaga o login só daquele aparelho; uma cópia continuaria valendo até vencer] → já é assim hoje, com 8 horas. Um botão "Sair de todos os aparelhos" pode ser outra change.
