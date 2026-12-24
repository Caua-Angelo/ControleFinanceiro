# Proposal

## Why

Lançar cada compra à mão é o que mais dá trabalho no app. A conexão automática com o banco foi adiada, mas os bancos já deixam baixar o extrato em arquivo, de graça.

## What Changes

- A aba Transações ganha o botão "Importar extrato", que aceita arquivos **OFX e CSV**, do extrato da conta ou da fatura do cartão.
- Antes de gravar, uma tela de **conferência** mostra cada linha do arquivo. A pessoa escolhe o que entra e pode mudar a descrição, o tipo e a categoria.
- A **categoria é sugerida** pelo que a pessoa já usou em lançamentos com a mesma descrição.
- **Repetidos ficam de fora:** o que já foi importado não entra de novo, e o que parece já ter sido lançado à mão vem desmarcado, com um aviso.
- Pagamento de fatura, parcela e estorno também vêm desmarcados, porque entrariam em dobro ou no lugar errado.
- O arquivo é lido no próprio navegador. Só as linhas escolhidas vão para a API do app.

## Capabilities

### New Capabilities

- `importar-extrato`: ler um arquivo OFX ou CSV do banco, conferir as linhas e lançar as escolhidas.

### Modified Capabilities

Nenhuma. Os limites de `limites-uso` continuam iguais e valem também para a importação.

## Impact

- **Front-End**: leitura dos arquivos, `ModalImportar`, `GestaoTransacoes` e `TransacaoService`.
- **Back-End**: rota `POST /api/transacoes/importar` e o campo `IdentificadorImportacao` em `Transacao`.
- **Banco**: uma coluna nova, vazia nas transações atuais, e um índice. **Exige rodar um script no Supabase antes do merge.**
- **Pacotes novos**: nenhum.
- **Testes**: xUnit e Vitest em cada tarefa.
