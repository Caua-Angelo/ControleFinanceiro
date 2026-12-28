# Texto da tela sem esperar a animação

## Why

Num computador lento (CPU 4x mais lenta, Slow 4G, sem cache), o Cauã mediu LCP de 4,48 s na Visão geral. O texto que demora é o "Sobrou em dezembro até agora", do card Metas.

Quando a tela abre com os dados da última visita, esse texto já está pronto. Ele espera a animação de entrada: o card começa invisível e leva 0,7 s para aparecer. Além disso, o polvo de abertura é o último arquivo a baixar e, com internet lenta, quase não chega a ser visto.

Medidas em laboratório, com o mesmo limite do Cauã, dados fictícios e tela de 1440 × 900 (4 medidas de cada):

| | Hoje | Com a mudança |
| --- | --- | --- |
| Maior texto da Visão geral (LCP) | 4,1 s | 3,3 s |
| Primeira coisa na tela (FCP) | 2,8 a 2,9 s | 1,6 s |

## What Changes

- Os cards que já estão na tela quando ela abre sobem como hoje, mas visíveis desde o começo, sem o esmaecer. Vale para todas as telas com essa animação.
- No Resumo, enquanto os dados não chegaram, os cards continuam aparecendo aos poucos. Sem isso, o Lighthouse acusou um pulo na aba Transações, quando a lista chega e o card cresce.
- Os cards mais abaixo continuam subindo e aparecendo quando a pessoa rola até eles.
- O desenho do polvo de abertura vai dentro da página, sem esperar outro arquivo.

## Fora desta mudança

- O LCP continua acima dos 2,5 s recomendados nesse cenário. O que resta é quase todo o tempo de baixar e abrir o código do site.
- Separar as janelas e as abas Análise e Investimentos em outros arquivos foi testado: ganhou menos de 0,1 s e não compensa.
- Quando não há dados da última visita, a tela ainda espera a API, e o LCP quase não muda.

## Impact

- Só o site: `Entrada.tsx`, `index.html` e um plugin de build em `ferramentas/`. Nenhum pacote novo, e a política de conteúdo não muda.
