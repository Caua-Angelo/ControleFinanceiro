# Tasks

## 1. Regras e banco

- [x] 1.1 Criar o modelo `Orcamento` com as validações de valor e categoria. Verificação: novo `Unit/Domain/OrcamentoTests.cs`.
- [x] 1.2 Mapear a tabela (uma linha por conta e categoria), a migration `AdicionaOrcamentos` e o script do Supabase com RLS ligado. Verificação: novo `Integration/Migrations/OrcamentosMigrationTests.cs` (sobe e desce, categoria excluída leva o limite, duas gravações juntas), rodado num Postgres local.

## 2. API

- [x] 2.1 Criar o serviço e as rotas `GET` e `PUT /api/orcamentos`. Verificação: novo `Integration/Controllers/OrcamentoControllerTests.cs` (definir, trocar, tirar, valor inválido não grava nada) e `Integration/Controllers/IsolamentoEntreUsuariosTests.cs` (categoria básica e categoria de outra conta).

## 3. Site

- [x] 3.1 Calcular o gasto do mês por categoria com a regra do total de Despesas. Verificação: novo `Utils/orcamento.test.ts` (cartão depois do fechamento, parcelas, soma igual ao total de Despesas).
- [x] 3.2 Criar o `CardOrcamento` e o modal de limites. Verificação: novo `Components/CardOrcamento.test.tsx` (cores, ordem, falta e passou, vazio, olhinho, salvar e tirar limite).
- [x] 3.3 Mostrar o card na Visão geral, abaixo do calendário. Verificação: `Pages/index.abas.test.tsx` (mês, "Todos os meses" e filtro de tipo).

## 4. Conferência geral

- [x] 4.1 Rodar os testes do back-end, inclusive os de Postgres, e `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
- [ ] 4.2 Antes do merge, o Cauã roda o script no Supabase.
