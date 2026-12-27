# Tasks

## 1. API

- [x] 1.1 Aceitar data futura até 5 anos à frente ao criar e editar transação. Verificação: `Unit/Domain/TransacaoTests.cs` e `Integration/Controllers/TransacaoControllerTests.cs`.
- [x] 1.2 Recusar na importação a linha com data depois de hoje em Brasília. Verificação: `Integration/Controllers/ImportarTransacoesTests.cs`.

## 2. Site

- [x] 2.1 Criar a etiqueta "Previsto" e mostrá-la na aba "Transações", no computador e no celular. Verificação: `src/Components/GestaoTransacoes.test.tsx`.
- [x] 2.2 Mostrar a etiqueta na lista do dia e na lista do celular do calendário. Verificação: `src/Components/CalendarioMes.test.tsx`.
- [x] 2.3 Mostrar a etiqueta na compra à vista futura do extrato do cartão. Verificação: `src/Components/CardFatura.test.tsx`.

## 3. Conferência

- [x] 3.1 Atualizar a regra da data no `README.md`.
- [x] 3.2 Rodar os testes da API, lint, testes, build e Lighthouse do site, e passar o WAVE nas três telas, nos modos claro e escuro.
