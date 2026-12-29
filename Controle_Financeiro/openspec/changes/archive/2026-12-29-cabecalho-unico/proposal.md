# Cabeçalho e barra do Resumo numa faixa só

## Why

No Resumo, o topo tem duas faixas: o cabeçalho com o logo, Versão, Perfil, Sair e o botão de tema, e logo abaixo um card separado com as abas e os filtros. As duas ocupam altura e parecem coisas diferentes, embora sejam a navegação da mesma tela.

## What Changes

- No Resumo, as abas (Visão geral, Transações, Cartões, Análise, Investimentos) e os filtros (olhinho, mês, tipo e Limpar filtros, ou o período da Análise e dos Investimentos) passam a ficar dentro do cabeçalho, sem o card separado.
- A partir de 1800px de largura, tudo fica numa linha só: logo, abas, filtros e menu.
- Abaixo de 1800px, o cabeçalho tem duas partes: logo e menu em cima, abas e filtros embaixo. No celular, as abas ocupam uma linha e os filtros a de baixo, como hoje.
- A partir de 1280px, o cabeçalho com as abas continua preso no topo da tela. Abaixo disso, ele rola junto com a página, para não tomar metade da tela do celular. As outras telas não mudam.
- Sobre o fundo escuro do cabeçalho, as abas, os filtros e as listas que eles abrem usam as cores do modo escuro também no modo claro.
- O aviso "As faturas de ... já venceram" continua embaixo dos filtros, agora dentro do cabeçalho.

## Impact

- Só o site: `layout.tsx` ganha um lugar para a barra, e o Resumo põe a barra nele.
- As outras telas (Perfil, Cartões, Versão, Imposto de Renda) ficam como estão.
- O que cada aba e cada filtro faz não muda.
