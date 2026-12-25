# Proposal

## Why

O login vale 2 dias. A rotina que confere os proventos e investimentos roda nos dias 5, 10, 20 e 30 pelo Chrome do Cauã, então quase sempre encontraria o Octapod deslogado. Guardar a senha para a rotina entrar sozinha seria menos seguro do que um login que dura mais.

## What Changes

- A tela de login ganha a opção "Manter conectado por 30 dias", desmarcada por padrão.
- Marcada, aquele login vale 30 dias, contados da entrada. Desmarcada, continua valendo 2 dias.
- A escolha vale só para o navegador ou app em que a pessoa entrou.
- Trocar a senha pelo link de recuperação ou trocar o e-mail continua encerrando na hora todos os logins, inclusive os de 30 dias.
- Quem já está logado continua com o prazo atual até entrar de novo.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: a duração do login passa a depender da opção "Manter conectado por 30 dias".

## Impact

- **Segurança**: só quem marcar a opção fica com o acesso aberto por mais tempo. Detalhes no design.
- **Back-End**: `LoginRequestDTO.cs`, `AuthService.cs`, `IJwtService.cs` e `JwtService.cs`.
- **Front-End**: `LoginPage.tsx` e `AuthService.ts`.
- **Banco, pacotes e Render**: nenhuma mudança, script ou variável nova.
- **Outras mudanças em andamento**: os componentes novos do React Bits mexem em Transações, abas, metas, cartões e gráfico, e não na tela de login nem na API.
- **Fora do escopo**: renovar o prazo com o uso, botão "Sair de todos os aparelhos" e chave de acesso só para lançamentos.
