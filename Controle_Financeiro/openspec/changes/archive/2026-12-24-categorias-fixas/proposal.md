# Proposal

## Why

Hoje cada pessoa cria as próprias categorias antes de conseguir lançar qualquer coisa. Isso atrasa o começo e gera nomes repetidos ou vagos. Uma lista pronta, que cubra a maioria dos casos, resolve os dois problemas.

## What Changes

- O app passa a ter 33 categorias fixas, iguais para todas as contas: 20 de despesa, 7 de receita e 6 de investimento. A lista está em `specs/categorias/spec.md`.
- **BREAKING:** ninguém mais cria, edita nem exclui categoria, nem na tela nem na API.
- A tela Categorias e o item dela no menu deixam de existir. O endereço antigo leva ao Resumo.
- As categorias aparecem em ordem alfabética nas listas de escolha, com "Outros" no fim.
- Lançamentos, compras parceladas, recorrentes e limites do orçamento que usam uma categoria antiga passam para a fixa equivalente. Valores, datas e descrições não mudam.
- **Banco:** um script altera dados existentes e precisa ser rodado no Supabase antes do merge. Ele guarda uma cópia de qual era a categoria de cada item.

## Capabilities

### New Capabilities

- `categorias`: lista fixa de categorias e a passagem das antigas para ela.

### Modified Capabilities

- `isolamento-usuarios`: não há mais categoria própria de uma conta.
- `limites-uso`: sai o limite de 200 categorias.
- `lancamentos`: a regra do "+" vale só para a descrição da transação.
- `lancamentos-recorrentes`: a regra de exclusão vale só para cartão.
- `orcamento-categoria`: sai o caso da categoria excluída.
- `identidade-visual`, `layout-telas`, `avisos` e `protecoes-navegador`: deixam de citar a tela Categorias.

## Impact

- **Back-End**: `CategoriaController`, `CategoriaService`, `CategoriaRepository`, `LimitesUsoOpcoes` e os DTOs de incluir e alterar.
- **Front-End**: `Pages/Categoria.tsx`, `CategoriaService.ts`, `layout.tsx` e `app.tsx`.
- **Banco**: migration `CategoriasFixas` e script para o Supabase.
- **Pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa. Os que criam categoria pela API passam a usar as fixas.
