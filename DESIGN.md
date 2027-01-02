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
| `tinta` | `#6D4AFF` | `#6D4AFF` | Botão principal |
| `espuma` | `#F2F6FA` | `#315480` | Opção escolhida, filtros e caixas de apoio |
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
