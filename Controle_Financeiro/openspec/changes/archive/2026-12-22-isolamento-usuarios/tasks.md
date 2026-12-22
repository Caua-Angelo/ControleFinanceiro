# Tasks

## 1. Isolamento entre contas

- [x] 1.1 Testar leitura, alteração, exclusão e uso de dados de outra conta em cartões, categorias, compras, parcelas e transações. Verificação: `Integration/Controllers/IsolamentoEntreUsuariosTests.cs`.
- [x] 1.2 Responder 403 ao pagar ou reabrir a parcela de outra conta. Verificação: `Integration/Controllers/IsolamentoEntreUsuariosTests.cs` (falhava com 401 antes da correção).

## 2. Conferência geral

- [x] 2.1 Rodar `dotnet test` e `openspec validate isolamento-usuarios --strict`.
