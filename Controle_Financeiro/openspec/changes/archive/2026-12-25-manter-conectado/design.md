# Design

## Context

- O prazo é uma constante em `JwtService` (`Validade`, 2 dias). O site lê o vencimento de dentro do próprio token, guardado no `localStorage`.
- A API confere a versão da sessão no banco a cada pedido (`VersaoSessaoJwt`), então trocar a senha ou o e-mail derruba qualquer login na hora, seja qual for o prazo.
- A rotina de proventos usa o Chrome do Cauã já logado e só lança depois do ok dele.

## Goals / Non-Goals

**Goals:**
- Permitir um login de 30 dias para quem escolher.
- Não mudar nada para quem não escolher.

**Non-Goals:**
- Login que nunca vence. A pessoa entra de novo depois de 30 dias.
- Dar à rotina um acesso separado do login do Cauã.

## Decisions

1. **30 dias fixos a partir da entrada, sem renovar com o uso.** Um login copiado tem fim certo. Renovar evitaria digitar a senha uma vez por mês, mas pediria token de renovação, tabela nova e deixaria uma cópia valer enquanto fosse usada.
2. **Desmarcada por padrão.** O prazo maior é uma escolha de quem está em um aparelho próprio.
3. **O site manda só sim ou não (`manterConectado`), e a API decide o prazo.** Ninguém consegue pedir um prazo maior que 30 dias. Sem o campo, vale 2 dias, então site e API podem ser publicados em qualquer ordem.
4. **Prazos como constantes no código.** São regra do produto, como na change `login-dois-dias`.

## Risks / Trade-offs

- [Quem usar o computador ou o celular desbloqueado entra no Octapod por até 30 dias, e não 2] → marcar só em aparelho próprio e com bloqueio de tela.
- [Uma cópia do login salvo no navegador vale por até 30 dias] → a política de conteúdo do site dificulta que um script de fora rode ou envie o login. Trocar a senha em "Esqueci minha senha" derruba a cópia na hora.
- ["Sair" apaga o login só daquele aparelho; uma cópia continua valendo até vencer] → já é assim hoje, com 2 dias. Para encerrar tudo, trocar a senha.
- [O login vence no meio do mês da rotina] → a rotina avisa e não lança nada; basta entrar de novo com a opção marcada.
