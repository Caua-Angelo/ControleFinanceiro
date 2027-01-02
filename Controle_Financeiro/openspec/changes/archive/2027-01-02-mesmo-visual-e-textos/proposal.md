# Proposal

## Why

O Cauã pediu, em 02/01/2027, para corrigir os 16 padrões que mudam de uma página para outra. Esta mudança cobre os sete de aparência e de texto. Hoje o botão principal tem de 32 a 46px, há dois estilos de campo, o cartão escolhido é o único verde e a mesma coisa tem nomes diferentes.

## What Changes

- **Opção escolhida**: roxo em todas as telas, inclusive no cartão da aba Cartões.
- **Botão principal**: 40px de altura, com a mesma letra e os mesmos cantos.
- **Campos**: o campo das transações em todo o site.
- **Janelas**: a do cartão fica igual às outras, e todas usam o mesmo fundo, canto, título e X.
- **Listas**: Gerenciar cartões, Todo mês e Parceladas com uma linha fina entre os itens.
- **Lista vazia, carregando e páginas**: um formato para cada caso.
- **Textos**: os mesmos nomes, maiúsculas, datas e sinal de menos. As explicações fixas da aba Cartões e de "Paguei a fatura" vão para o "i".
- **`DESIGN.md`**: ganha essas medidas, para as próximas telas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `identidade-visual`: opção escolhida, botão principal e campos.
- `formularios`: aparência das janelas.
- `layout-telas`: listas em linhas, lista vazia, carregando e páginas.
- `textos-do-site`: nomes e formatos.
- `ocultar-valores`: o sinal de menos dos valores escondidos.
- `regras-para-agentes`: `DESIGN.md` com as medidas.

## Impact

- **Front-End**: `Button`, um componente de campo e um de janela, usados por todas as telas, `Paginacao` e os textos.
- **Back-End, banco e privacidade**: nada muda, e não há script para rodar.

## Fora do escopo

- Cores da marca, fonte e ordem dos assuntos.
- O cupom da fatura e o carnê, que imitam papel.
- Os valores sem centavos da Análise, que são médias.
- Comportamento, que está em `mesmo-jeito-de-usar`.
