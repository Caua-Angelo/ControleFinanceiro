# Maiores valores no quadrinho do dia

## Why

Cada dia do calendário mostra no máximo 2 etiquetas. Hoje elas são os 2 primeiros lançamentos na ordem em que chegam, então um café pode aparecer e o salário ficar escondido no "+N".

## What Changes

- Depois das faturas a pagar, o quadrinho do dia mostra os lançamentos de maior valor, entrada ou saída.
- As faturas continuam primeiro, o "+N" conta o mesmo resto, e a lista completa do dia clicado fica na ordem de antes.

## Impact

- Só a escolha das etiquetas em `src/Utils/calendario.ts`. As contas e a lista em celular não mudam.
