# Cores e balões do resumo do mês

## Why

No card "Resumo de <mês>", o "Sobrou" aparece duas vezes: na linha de valores e na barra. As cores dos valores também não são as mesmas da barra, e a barra só mostra porcentagens, sem dizer quanto cada parte vale em reais.

## What Changes

- O "Sobrou" (ou "Faltou") sai da linha de valores. Ficam Receitas, Despesas e Investimentos.
- No modo escuro, os valores e a barra usam as mesmas cores: verde `#86EFAC` nas receitas e no que sobrou, vermelho `#FCA5A5` nas despesas e azul `#93C5FD` nos investimentos.
- No modo claro, esses tons quase somem no card branco (contraste perto de 1,5:1). Nele, valores e barra usam o verde, o vermelho e o azul fortes que o site já tem.
- Cada parte da barra mostra um balão com o valor em reais, ao passar o mouse, ao tocar e pelo teclado. Ele acompanha o mouse.
- A barra fica contínua: sai o espaço entre as partes, e o limite vira uma seta em cima dela, no lugar do risco que a cortava.

## Impact

- Só o site: `FaixaTotais.tsx` e quatro cores novas na paleta, usadas só nesse card. As outras telas não mudam de cor.
- Quando as saídas passam da receita, a frase embaixo da barra continua dizendo quanto passou. Sem receita ou com filtro de tipo, o card deixa de mostrar o "Faltou".
