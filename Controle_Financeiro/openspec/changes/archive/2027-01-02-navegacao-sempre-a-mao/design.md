# Design

## Context

Hoje as abas são desenhadas pelo Resumo e levadas ao cabeçalho, por isso só existem nele. A aba ativa fica em `?aba=` e o mês, em `?mes=` e `?fatura=`.

## Decisions

### Menu de baixo como navegação, e não como abas

No celular, a barra é um `<nav>` de links, com `aria-current="page"` na tela aberta. Uma lista de abas (`role="tablist"`) só pode conter abas, e o "+" no meio dela seria um erro de acessibilidade. Sem a lista de abas, o conteúdo do Resumo no celular deixa de ser um `tabpanel`.

A partir de 640px, o Resumo mantém as abas de hoje, com setas do teclado e arraste. Nas outras telas, as mesmas cinco opções aparecem como links com a mesma aparência, sem nenhuma marcada.

### O "+" fora do Resumo

O cadastro precisa das transações, dos cartões e das categorias que só o Resumo carrega. Nas abas do Resumo, ele abre por cima da aba atual. Nas outras telas, o "+" leva à Visão geral com o cadastro aberto. Carregar tudo isso no Perfil deixaria a tela mais pesada.

### Mês mantido entre as telas

O último `mes` e `fatura` do Resumo ficam em memória e entram no endereço dos links das abas. Não vão para o `localStorage`: abrir o site outro dia continua mostrando o mês de abertura.

### Total da fatura na aba

"Cartões · R$ 1.210" continua só no Resumo, que já tem as faturas. Nas outras telas aparece "Cartões".

## Risks / Trade-offs

- A barra ocupa cerca de 65px da tela. Em troca, a linha das abas e a do "+ Nova transação" saem do topo.
- Barra fixa pode cobrir o fim da página, um campo ou o teclado do celular. O conteúdo ganha espaço embaixo, e a barra some enquanto um campo de texto está em uso.
- Os nomes precisam caber em 320px, também com a letra do navegador em 200%. Conferir num navegador de verdade, porque o Vitest não mede posições.
