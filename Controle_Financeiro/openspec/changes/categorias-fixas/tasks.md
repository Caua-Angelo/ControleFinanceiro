# Tasks

## 1. Antes do código

- [x] 1.1 O Cauã roda `consulta-categorias.sql` no Supabase e aprova a tabela "antiga → nova", registrada no `design.md`.

## 2. Banco

- [x] 2.1 Criar a migration `CategoriasFixas` e o script do Supabase: lista fixa, passagem das antigas, soma dos limites e tabela `CategoriaAntiga` com RLS. Verificação: novo `Integration/Migrations/CategoriasFixasMigrationTests.cs` (33 categorias, nome igual com outra grafia, tabela aprovada, sobra em "Outros", quatro tabelas, limites somados, totais iguais, rodar duas vezes), num Postgres local.

## 3. API

- [x] 3.1 Deixar em `/api/categorias` só as consultas, com a ordem definida. Verificação: `Integration/Controllers/CategoriaControllerTests.cs` (lista, ordem, 405 ao criar, alterar e excluir).
- [x] 3.2 Tirar o limite de categorias por conta e as regras de exclusão que ficaram sem uso. Verificação: `Unit/Services/LimitesUsoOpcoesTests.cs` e `Integration/Controllers/LimitesUsoTests.cs`.
- [x] 3.3 Adaptar os testes que criam categoria pela API. Verificação: `Integration/Controllers/IsolamentoEntreUsuariosTests.cs`, `RecorrenciaControllerTests.cs` e `OrcamentoControllerTests.cs`.

## 4. Site

- [x] 4.1 Remover a tela Categorias, o item do menu e as chamadas de criar, alterar e excluir; `/categoria` leva ao Resumo. Verificação: `Components/layout.test.tsx` e `App.test.tsx`.
- [x] 4.2 Conferir a ordem da API nas listas de escolha de nova transação, importação, recorrentes e orçamento. Verificação: `Components/ModalNovaTransacao.test.tsx` e `Components/CardOrcamento.test.tsx`.

## 5. Conferência geral

- [x] 5.1 Rodar os testes do back-end, inclusive os de Postgres, e `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
- [ ] 5.2 Antes do merge, o Cauã roda o script no Supabase.
- [ ] 5.3 Depois da publicação, o Cauã roda o script de novo e a conferência.
