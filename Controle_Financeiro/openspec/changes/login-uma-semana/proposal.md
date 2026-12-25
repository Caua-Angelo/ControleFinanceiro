# Proposal

## Why

O login vence 8 horas depois da entrada. Com o Octapod instalado no celular, isso obriga a digitar e-mail e senha quase toda vez que a pessoa abre o app.

## What Changes

- O login passa a valer 7 dias, contados do momento em que a pessoa entra.
- Depois de 7 dias, a próxima ação leva para a tela de login, como hoje.
- Vale para todas as contas, no navegador e no app instalado.
- Trocar a senha pelo link de recuperação ou trocar o e-mail continua encerrando na hora os logins antigos, em todos os aparelhos.
- Quem já estiver logado na publicação fica com o prazo antigo até entrar de novo.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: passa a definir por quanto tempo o login vale.

## Impact

- **Segurança**: quem pegar um aparelho desbloqueado ou copiar o login salvo terá até 7 dias de acesso, e não até 8 horas. Detalhes no design.
- **Back-End**: `JwtService.cs`.
- **Front-End, banco, pacotes e desempenho**: nenhuma mudança. Não há script nem variável nova no Render.
- **Fora do escopo**: renovar o prazo a cada uso, opção "manter conectado" e botão "Sair de todos os aparelhos".
