# Proposal

## Why

Hoje, a marca e as ações da conta ficam na barra superior, enquanto as abas e os filtros do Resumo ficam em um segundo painel abaixo. Unir esses elementos em uma única barra reduz a separação visual e aproxima a tela do layout escolhido pelo Cauã.

## What Changes

- Integrar marca, abas do Resumo, controles de período e tipo, e ações da conta em uma única superfície horizontal no computador.
- Em telas estreitas, reorganizar os grupos dentro da mesma superfície sem cortar controles ou nomes.
- Preservar o comportamento atual das abas, filtros, navegação da conta, tema e menu móvel.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: definir a barra integrada do Resumo e seu comportamento responsivo.

## Impact

- Interface React: `Front-End/Controle_Financeiro/src/Components/layout.tsx`, `src/Pages/index.tsx` e componentes compartilhados do cabeçalho/abas.
- Testes Vitest do layout e da navegação do Resumo.
- Sem mudanças na API, banco de dados ou dependências.
