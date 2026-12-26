# Proposal

## Why

O Cauã não gostou das cores do calendário da Visão geral. O contraste passa no mínimo, mas num mês cheio os blocos roxos, azuis, verdes e vermelhos se misturam com os fundos diferentes de dia útil, fim de semana e feriado. Entre três opções em imagem, ele escolheu "Só o valor colorido".

## What Changes

- Os lançamentos do dia perdem o bloco colorido: o nome fica na cor do texto e só o valor tem a cor do tipo.
- Todos os dias têm o mesmo fundo do card, com um contorno fino. Fim de semana e feriado deixam de ter fundo próprio; o feriado continua com o nome em amarelo.
- A fatura do cartão deixa de ser um bloco roxo cheio e passa a ter só o contorno roxo.
- Vale para os modos claro e escuro. A lista do celular e a lista do dia já são assim e não mudam.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: cor dos lançamentos, dos dias e da fatura no calendário.
- `identidade-visual`: o contraste do valor passa a ser medido sobre o fundo do dia.

## Impact

- **Front-End**: `CalendarioMes.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
