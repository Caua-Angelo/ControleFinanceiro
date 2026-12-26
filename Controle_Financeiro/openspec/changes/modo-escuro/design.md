# Design

## Context

- As cores vêm do `@theme` do Tailwind, que vira variáveis de CSS. Trocar o valor das variáveis muda todas as telas.
- Hoje a mesma cor tem papéis diferentes: `abismo` é o texto dos cards e também o fundo do cabeçalho, e `white` é o fundo dos cards e também o texto dos botões roxos. No modo escuro esses papéis se separam.
- A política de conteúdo do site não aceita script escrito dentro da página.

## Goals / Non-Goals

**Goals:**
- Modo escuro legível em todas as telas, inclusive login, janelas e gráficos.
- Modo claro igual ao de hoje.

**Non-Goals:**
- Guardar a escolha na conta: ela vale para cada navegador.
- Mudar o PDF e o Excel exportados, que continuam claros.
- Botão no login, que segue a escolha guardada ou o aparelho.

## Decisions

1. **Cores por papel, e não uma classe `dark:` em cada elemento.** Entram `superficie`, `texto`, `marcado`, `aviso` e `aviso-fundo`. Um bloco só no `index.css` dá os valores escuros. Com `dark:`, seriam centenas de classes a repetir, e uma tela nova nasceria sem modo escuro.
2. **Verde, vermelho, azul e roxo têm um tom para texto e outro para fundo.** No escuro, o texto precisa clarear, e o fundo com letra branca não pode.
3. **Botão no cabeçalho, e não ao lado do olhinho.** O olhinho só existe no Resumo; o modo vale para o site todo.
4. **Sem escolha guardada, vale o modo do aparelho**, inclusive se ele mudar com o site aberto.
5. **`public/tema.js` roda antes da tela aparecer**, para não haver clarão. Um teste confere que ele decide igual ao resto do app.
6. **O tema fica em `data-tema` no `<html>`, com `color-scheme`**, para calendários e barras de rolagem do navegador acompanharem.

## Risks / Trade-offs

- [Uma tela nova usar `bg-white` ou `text-abismo` e ficar errada no escuro] → um teste recusa essas classes.
- [Quem usa o aparelho no modo escuro verá o site mudar sozinho] → um clique no botão volta ao claro, e a escolha fica guardada.
