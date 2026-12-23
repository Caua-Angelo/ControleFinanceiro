# Proposal

## Why

Salário, aluguel e assinaturas são iguais todo mês, e hoje precisam ser digitados um por um. Quem esquece fica com o Resumo do mês errado.

## What Changes

- O cadastro de transação ganha a opção "Repetir todo mês", com um mês final opcional. Vale para receita, despesa (no dinheiro ou no cartão) e investimento. Compra parcelada não repete.
- No dia marcado, o app cria a transação sozinho. Se ninguém abriu o app nesse dia, ela aparece na próxima abertura, com a data certa.
- A aba Transações ganha a lista "Recorrentes", para editar, pausar, retomar e excluir.
- Mudar ou excluir uma recorrência só afeta os próximos meses. O que já foi lançado fica como está.
- As transações criadas assim mostram a etiqueta "Recorrente".
- **Banco:** uma tabela nova e uma coluna nova em `Transacao`. O script precisa ser rodado no Supabase antes do merge.

## Capabilities

### New Capabilities

- `lancamentos-recorrentes`: cadastro, geração mensal, edição, pausa e exclusão de lançamentos que se repetem.

### Modified Capabilities

- `resumo-calendario-abas`: a aba Transações ganha a lista "Recorrentes" e a etiqueta nas transações.

## Impact

- **Back-End**: modelo `Recorrencia`, serviço, repositório e rotas `/api/recorrencias`; a listagem de transações passa a gerar as que venceram; exclusão de categoria e de cartão passa a considerar as recorrências.
- **Front-End**: `ModalNovaTransacao.tsx`, `GestaoTransacoes.tsx` e uma lista nova de recorrentes.
- **Banco**: migration `AdicionaRecorrencias` e script para o Supabase. Só adiciona, não altera dados.
- **Pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa.
