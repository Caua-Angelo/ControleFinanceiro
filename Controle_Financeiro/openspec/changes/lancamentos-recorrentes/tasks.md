# Tasks

## 1. Regras e banco

- [x] 1.1 Criar o modelo `Recorrencia` com validações, cálculo da próxima data (dia 29 a 31, mês final), edição, pausa e retomada. Verificação: novo `Unit/Domain/RecorrenciaTests.cs`.
- [x] 1.2 Mapear a tabela, `Transacao.RecorrenciaId`, a migration `AdicionaRecorrencias` e o script do Supabase com RLS ligado. Verificação: novo `Integration/Migrations/RecorrenciasMigrationTests.cs` (sobe e desce sem mudar as transações existentes), rodado num Postgres local.

## 2. API

- [x] 2.1 Criar o serviço e as rotas `/api/recorrencias` (listar, criar, editar, pausar, retomar e excluir), com o limite por conta. Verificação: novo `Integration/Controllers/RecorrenciaControllerTests.cs` e `Integration/Controllers/IsolamentoEntreUsuariosTests.cs` (403 e 409 entre contas).
- [x] 2.2 Gerar as vencidas em `GET /api/transacoes`, com o dia de Brasília. Verificação: novo `Integration/Controllers/GeracaoRecorrenciasTests.cs` (meses atrasados, noite da véspera, transação excluída não volta, falha não derruba a lista) e teste em Postgres com duas chamadas ao mesmo tempo.
- [x] 2.3 Impedir a exclusão de categoria e cartão usados por recorrência. Verificação: `Integration/Controllers/RecorrenciaControllerTests.cs` (`CategoriaECartaoUsados_NaoSaoExcluidos`).

## 3. Site

- [x] 3.1 Adicionar "Repetir todo mês" e o mês final ao `ModalNovaTransacao.tsx`. Verificação: `Utils/recorrencia.test.ts` e `Components/ModalNovaTransacao.test.tsx` (cria recorrência, avisa quantos meses serão lançados, não aparece em parcelada).
- [x] 3.2 Criar a lista "Recorrentes" com editar, pausar, retomar e excluir. Verificação: novo `Components/ListaRecorrentes.test.tsx` e `Pages/index.abas.test.tsx` (`?lista=recorrentes`).
- [x] 3.3 Mostrar a etiqueta "Recorrente" nas transações. Verificação: `Components/GestaoTransacoes.test.tsx`.

## 4. Conferência geral

- [x] 4.1 Rodar os testes do back-end, inclusive os de Postgres, e `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
- [ ] 4.2 Antes do merge, o Cauã roda o script no Supabase.
