# Proposal

## Why

No mini gráfico de evolução da Visão geral, a coluna de investimento é bem mais fina que a de receita e despesa. Ela parece menos importante e fica difícil de comparar. No gráfico grande as duas já têm a mesma largura.

## What Changes

- No mini gráfico, a coluna de investimento passa a ter a mesma largura da coluna de receita e despesa, em 3, 6 e 12 meses.
- Para caber, a coluna de receita e despesa fica um pouco mais fina.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `layout-telas`: a regra da mesma largura passa a valer também no mini gráfico.

## Impact

- **Front-End**: só `Components/MiniEvolucao.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
