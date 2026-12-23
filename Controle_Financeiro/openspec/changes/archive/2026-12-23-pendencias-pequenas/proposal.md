# Proposal

## Why

Cinco incômodos achados nos testes de 21/12 continuam no app: "Tesouro IPCA+" é recusado, não dá para filtrar por investimentos, o modal de editar só fecha pelo "Cancelar", os avisos cobrem o menu e a aba Transações vazia mostra duas mensagens dizendo a mesma coisa.

## What Changes

- A API aceita "+" na descrição da transação e no nome da categoria.
- O filtro de tipo do Resumo ganha a opção "Investimentos". Com ela, as parcelas de compras (que são despesas) ficam fora dos totais e do gráfico de evolução. Hoje o gráfico já soma essas parcelas por engano com o filtro "Receitas"; isso também é corrigido.
- O modal de editar transação ou compra parcelada ganha o botão X e fecha com Esc, como o de cadastro.
- Os avisos (toasts) saem de cima do menu: canto inferior direito no computador e logo abaixo do cabeçalho no celular. Cliques passam através deles.
- A aba Transações vazia mostra só a mensagem "Nenhum lançamento encontrado". A segunda mensagem também aparecia, errada, em mês que só tem compra parcelada.
- Sem mudança no banco de dados.

## Capabilities

### New Capabilities

- `lancamentos`: caracteres aceitos na descrição da transação e no nome da categoria.
- `avisos`: posição e comportamento dos avisos na tela.

### Modified Capabilities

- `resumo-calendario-abas`: filtro "Investimentos", fechar o modal de edição e mensagem única na aba Transações.

## Impact

- **Back-End**: `ControleFinanceiro.Domain/Models/Transacao.cs` e `Categoria.cs`.
- **Front-End** (`Front-End/Controle_Financeiro/src`): `app.tsx`, `Pages/index.tsx`, `Utils/evolucaoPorMes.ts`, `Components/GestaoTransacoes.tsx`.
- **Banco e pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa.
