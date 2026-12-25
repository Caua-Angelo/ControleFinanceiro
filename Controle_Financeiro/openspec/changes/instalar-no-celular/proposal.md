# Proposal

## Why

Para usar o Octapod no celular é preciso abrir o navegador e achar o site. O site também não informa nome, ícone nem modo de abertura para o celular, então, ao ser colocado na tela inicial, ele depende do que cada navegador improvisa.

## What Changes

- O Octapod passa a poder ser instalado pelo menu do navegador, no Android (Chrome), no iPhone (Safari) e no computador (Chrome e Edge).
- Instalado, ele aparece na tela inicial com o nome "Octapod" e o ícone do polvo, e abre em janela própria, sem a barra de endereço.
- O ícone tem versões próprias para cada aparelho, para o polvo não ser cortado quando o Android usa ícone redondo.
- Quem usa pelo navegador não vê diferença.

## Capabilities

### New Capabilities

- `instalar-no-celular`: instalação do site como aplicativo, com nome, ícone e janela próprios.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: `index.html`, um `manifest.webmanifest` e quatro ícones PNG em `public/`. Nenhuma tela muda.
- **Política de conteúdo (CSP)**: não muda. O manifesto e os ícones vêm do próprio site, que `default-src 'self'` e `img-src 'self'` já liberam.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Fora do escopo**: uso sem internet, notificações, publicação na Play Store ou App Store, botão "Instalar" dentro do site e a duração do login (hoje 8 horas).
