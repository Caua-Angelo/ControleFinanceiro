# Design

## Context

- O Cauã escolheu esta melhoria em 24/12/2026.
- O site já é servido por HTTPS e já se adapta ao celular. Faltam o manifesto e os ícones em PNG; só existe `favicon.svg`.
- O Chrome instala pelo menu sem service worker desde a versão 108 no celular e a 112 no computador. Pede nome, ícones de 192 e 512px, `start_url` e `display`. O Safari não exige nada disso, mas usa o nome e o ícone informados.
- O login fica no `localStorage` e a API o encerra depois de 8 horas.

## Goals / Non-Goals

**Goals:**
- Instalar no Android, no iPhone e no computador com nome e ícone do Octapod.
- Não mudar nada para quem usa pelo navegador.

**Non-Goals:**
- Funcionar sem internet, enviar notificações ou publicar em loja.
- Aumentar a duração do login, que é decisão de segurança e mexe na API.

## Decisions

1. **Sem service worker.** Ele permitiria abrir sem internet, mas os dados vêm da API e a pessoa veria uma tela sem valores. Também guardaria versões antigas do site, com risco de alguém continuar na versão velha depois de uma publicação. Sem ele, o app instalado sempre carrega a versão que está no ar.
2. **Sem botão "Instalar" no site.** O aviso automático do Chrome ainda depende de service worker e o iPhone não oferece essa função a sites. A instalação é pelo menu do navegador.
3. **Manifesto escrito à mão em `public/`, sem pacote.** É um arquivo pequeno e fixo; `vite-plugin-pwa` só compensaria com service worker.
4. **Quatro ícones, todos do símbolo da marca:** 192 e 512px comuns, 512px `maskable` (fundo até a borda e polvo dentro da área segura, porque o Android recorta em círculo) e 180px para o iPhone, com fundo até a borda porque o iOS arredonda sozinho.
5. **`display: standalone`, `start_url` e `id` iguais a `/`, cores `#0B1D33`.** A cor da barra é a mesma do cabeçalho.

## Risks / Trade-offs

- [No iPhone o app instalado não compartilha o login com o Safari] → é regra do iOS. A pessoa entra uma vez no app.
- [O login vence em 8 horas, e isso incomoda mais num app] → fica como está nesta change; pode virar uma change própria.
- [Exportar PDF ou Excel pode se comportar diferente no app instalado do iPhone] → conferir no aparelho depois de publicado. Se falhar, corrigir em outra change; pelo Safari continua como hoje.
- [Links de e-mail, como o de redefinir senha, podem abrir no navegador] → funcionam lá do mesmo jeito.
- [Trocar o ícone depois pode demorar a chegar em quem já instalou] → usar o símbolo já escolhido como marca.
