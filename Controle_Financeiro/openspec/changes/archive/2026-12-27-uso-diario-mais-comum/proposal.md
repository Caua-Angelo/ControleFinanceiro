# Uso diário como nos outros sites

## Why

Em 27/12/2026 o Cauã pediu para corrigir os 14 pontos em que o Octapod foge do padrão de outros sites. Esta proposta cobre 12 deles, todos só no site. Os outros dois mexem na API e estão em `compra-paga-e-cadastro-curto`.

## What Changes

**Erros**

- O filtro de categoria da aba Transações passa a valer também para as compras parceladas.
- A nova compra aceita até 60 parcelas, como a edição e a API. Hoje para em 20.
- O botão Voltar do navegador volta para a aba anterior.
- Quando o login termina, a tela de entrar diz isso. Depois de entrar, a pessoa volta para onde estava.

**Dia a dia**

- A nova transação já abre com a data de hoje.
- Enter salva ao criar e ao editar uma transação ou uma recorrência.
- A lista de transações mostra a categoria de cada uma e, no computador, o título das colunas.
- O mês escolhido continua depois de atualizar a página (F5).
- No calendário, o dia escolhido ganha o botão "+ Nova transação neste dia", e clicar num lançamento abre a edição.
- As listas mostram 10 itens por página, com opção de 25 ou 50, e podem ser ordenadas por data ou por valor.
- Excluir cartão, compra parcelada, meta ou recorrência usa a mesma janela do site. Transação continua com o botão de segurar, que foi escolha do Cauã.

**Conta nova**

- A Visão geral de uma conta sem lançamentos mostra os primeiros passos: cadastrar um cartão, importar um extrato, lançar a primeira transação e definir limites. O card some no primeiro lançamento.

## Capabilities

### New Capabilities

- `primeiros-passos`: guia da conta nova na Visão geral.

### Modified Capabilities

- `lancamentos`: data de hoje, Enter, 60 parcelas e janela de exclusão.
- `resumo-calendario-abas`: Voltar entre as abas, categoria, ordem e tamanho da lista, e ações no dia do calendário.
- `resumo-filtro-mensal`: mês guardado no endereço da página.
- `conta-usuario`: aviso de login terminado e volta para a mesma tela.

## Impact

- **Site:** Resumo, aba Transações, calendário, cartões, metas, recorrentes e login.
- **API, banco e pacotes:** nada muda.
