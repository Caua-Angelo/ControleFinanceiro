# Proposal

## Why

Quem quer juntar dinheiro para algo, como R$ 2.000,00 até junho, não tem onde acompanhar isso no app. Fica sem saber quanto já guardou e quanto precisa guardar por mês para chegar lá.

## What Changes

- A pessoa cria metas com nome, valor e, se quiser, um mês limite.
- A Visão geral ganha o card "Metas", abaixo do "Orçamento". Cada meta mostra uma barra, quanto já foi guardado, quanto falta e quanto guardar por mês até o prazo.
- O botão "Guardar" soma um valor à meta. Também dá para retirar.
- Guardar numa meta **não cria transação** e não muda o saldo: é só um acompanhamento.
- **Banco:** uma tabela nova. O script precisa ser rodado no Supabase antes do merge.

## Capabilities

### New Capabilities

- `metas-economia`: criar metas, guardar e retirar valores e acompanhar o progresso.

### Modified Capabilities

- `resumo-calendario-abas`: a Visão geral ganha o card "Metas".
- `limites-uso`: cada conta pode ter até 20 metas.

## Impact

- **Back-End**: modelo `Meta`, serviço, repositório e rotas `/api/metas`.
- **Front-End**: componente novo `CardMetas` com os modais, cálculo do progresso e `Pages/index.tsx`.
- **Banco**: migration `AdicionaMetas` e script para o Supabase. Só adiciona, não altera dados.
- **Pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa.
