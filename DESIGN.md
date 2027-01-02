# Regras visuais do Octapod

Valem para toda tela nova ou alterada. Cada cor tem o mesmo nome na classe do Tailwind, como `bg-tinta` e `text-texto`.

## Cores

| Nome | Claro | Escuro | Onde usar |
| --- | --- | --- | --- |
| `abismo` | `#0B1D33` | `#0D1F36` | Topo e faixas azuis |
| `oceano` | `#0F2C4B` | `#0D1F36` | Rodapé e telas sem menu |
| `superficie` | `#FFFFFF` | `#24446C` | Folha das telas, janelas e campos |
| `texto` | `#0B1D33` | `#E9EFF6` | Títulos e textos |
| `texto-suave` | `#4A5D73` | `#C6D4E4` | Rótulos e detalhes |
| `tinta` | `#6D4AFF` | `#6D4AFF` | Botão principal e opção escolhida |
| `espuma` | `#F2F6FA` | `#315480` | Opções, filtros e caixas de apoio |
| `borda` | `#D5DFEA` | `#4A6B96` | Linhas finas e contorno de campo |
| `receita` | `#187A4F` | `#1C8354` | Dinheiro que entra |
| `despesa` | `#C93A3A` | `#C93A3A` | Dinheiro que sai e ações sem volta |
| `investimento` | `#2563A8` | `#2F70BA` | Investimentos |

A lista completa fica em `Controle_Financeiro/Front-End/Controle_Financeiro/src/theme/cores.ts`.

## Página

- O conteúdo vai direto na folha, em `Pagina`, sem card em volta.
- O azul fica no topo, no rodapé e nas faixas de ponta a ponta (`faixa-larga bg-abismo`).
- Assuntos diferentes ficam a 40px um do outro (`gap-10`). Onde o espaço não basta, use uma linha fina (`border-borda`).
- Lista é uma linha por item, com linha fina entre elas.
- Nenhuma tela rola para o lado, a partir de 320px.

## Títulos e textos

- Fonte Sora em tudo.
- Título numa cor só: `text-texto` na folha, `text-white` na faixa azul.
- Use `CardSecao` para o título, a descrição, as ações e o "i" de um bloco.
- Um número em destaque por tela. Os outros ficam menores, perto dele.

## Botões, campos e janelas

As classes ficam em `src/Components/pecas.ts` e as janelas usam `Janela`. Não escreva as medidas de novo na tela.

- Botão principal e o que fica ao lado dele (`BOTAO_PRINCIPAL`, `BOTAO_SECUNDARIO`): 40px de altura, cantos de 8px e letra de 14px em 600. Largura toda só no login, no cadastro e nas telas de senha e de confirmar o e-mail.
- Campo (`CLASSE_CAMPO`): 46px de altura, cantos de 12px e letra de 14px, que no celular tem 16px, para o iPhone não aproximar a tela.
- Janela (`Janela`): fundo azul com desfoque, cantos de 16px, título de 24px e X. No fim, `BotoesDaJanela`, com "Cancelar" à esquerda do principal. A pergunta de confirmação tem título de 20px e não tem X.
- Opção escolhida: fundo roxo na opção curta (`opcaoCurta`), e contorno roxo com fundo roxo claro na opção em caixa (`opcaoEmCaixa`). Verde, vermelho e azul só mostram dinheiro.

## Listas

- Lista vazia (`ListaVazia`): uma frase em destaque e, quando ajuda, o próximo passo, sem caixa.
- Enquanto os dados não chegam: "Carregando...", com o espaço da lista reservado.
- Lista longa (`Paginacao`): o rodapé só aparece com mais de 10 itens.

## Textos

- Maiúscula só na primeira palavra e em nomes próprios.
- O botão que grava se chama "Salvar". Os outros dizem o que fazem.
- Datas como 19/01/2027 e jan/27. Dinheiro que sai com "−", e não com hífen.
- Aviso de uma frase termina com ponto e não tem exclamação.

## Caixas permitidas

- Janelas que abrem por cima da página, balões e menus.
- Campos, botões e opções que a pessoa escolhe.
- Objetos que imitam um papel ou um cartão, como o cupom da fatura e o carnê das parcelas.
- Apoio em `espuma`, sem sombra, para filtros e resumos curtos.
- O formulário das telas sem menu, como o login.

## Não use

- Card branco com sombra em volta de cada bloco.
- Degradê em título, em barra ou no fundo da página.
- Fundo com brilho, ondas ou luzes em movimento.
- Ícone num quadradinho colorido ao lado do título.
- Linha em maiúsculas em cima do título.
- Fileira de cards iguais para mostrar números.
