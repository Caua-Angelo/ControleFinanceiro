# Proposal

## Why

A segunda avaliação com a skill Jury, em 25/12/2026, deu 6,7 de 10. Ela mostrou um defeito criado pela change `ajustes-visuais` e alguns pontos de acabamento:

- No celular, a aba Transações pula ao carregar (0,087; a meta é 0,05). A contagem nova é mais comprida e empurra os botões.
- Os botões quase não reagem ao mouse: a cor muda tão pouco que o jurado não viu diferença.
- A aba Cartões mostra dois seletores de mês iguais, um acima do outro.
- Cada transação ocupa uns 215px de altura no celular. Cabem três na tela.
- Leitor de tela e teclado: o campo Categoria não tem nome, o extrato da fatura não recebe o foco e falta um atalho para pular o menu.
- Todas as telas têm o mesmo título na aba do navegador, e o link compartilhado sai sem descrição nem imagem.

É a primeira de três etapas para chegar perto de 7,5. As outras são a velocidade no celular e o polvo em mais telas.

## What Changes

- A contagem de Transações fica numa linha só dela no celular e diz "Carregando..." até os dados chegarem.
- Botões e abas têm a mesma reação ao mouse: sobem um pouco e ganham sombra, contorno ou fundo. Ao clicar, afundam.
- Na aba Cartões, a barra de cima fica só com as abas e o olhinho. O mês é escolhido em "Mês da fatura".
- No celular, a transação mostra descrição e valor numa linha, e data, tipo e cartão na outra.
- No celular, o extrato da fatura aparece inteiro, sem rolagem dentro do card.
- Nomes para leitor de tela, atalho "Pular para o conteúdo" e botões pequenos com pelo menos 24px de altura.
- Título próprio em cada tela, e descrição e imagem para o link compartilhado.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `animacoes`: reação dos botões ao mouse.
- `resumo-calendario-abas`: contagem, transação no celular e extrato da fatura.
- `resumo-filtro-mensal`: onde o seletor principal aparece.
- `identidade-visual`: título das telas e link compartilhado.
- `layout-telas`: uso por teclado e leitor de tela.

## Impact

- **Front-End**: `index.css`, `index.html`, `Pages/` e `Components/`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa. Mudam os testes atuais que procuram os nomes antigos dos botões do calendário e do carnê.
