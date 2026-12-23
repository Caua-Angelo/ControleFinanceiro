# Proposal

## Why

O app mostra quanto foi gasto no mês, mas não diz se isso é muito ou pouco. Quem quer gastar até R$ 800 em mercado só descobre que passou somando as compras à mão.

## What Changes

- A pessoa pode definir um limite por mês para cada categoria de despesa.
- A Visão geral ganha o card "Orçamento", com uma barra por categoria: quanto já foi gasto, o limite e quanto falta ou passou.
- A barra é verde até 80% do limite, amarela de 80% a 100% e vermelha quando passa.
- Os limites são definidos num modal aberto pelo próprio card. Valem para todos os meses, até a pessoa mudar.
- **Banco:** uma tabela nova. O script precisa ser rodado no Supabase antes do merge.

## Capabilities

### New Capabilities

- `orcamento-categoria`: limite mensal por categoria de despesa e o acompanhamento do gasto.

### Modified Capabilities

- `resumo-calendario-abas`: a Visão geral ganha o card "Orçamento", abaixo do calendário.

## Impact

- **Back-End**: modelo `Orcamento`, serviço, repositório e rotas `/api/orcamentos`.
- **Front-End**: componente novo `CardOrcamento`, modal de limites, cálculo do gasto por categoria e `Pages/index.tsx`.
- **Banco**: migration `AdicionaOrcamentos` e script para o Supabase. Só adiciona, não altera dados.
- **Pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa.
